import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { qualifyStdBinary } from './test-std-binary.mjs';

export function openRawStd(wasm) {
  const wasmModule = new WebAssembly.Module(wasm);
  const live = new Set();
  const imports = {};
  const byteModule = '[export]wasmc:std/bytes@1.6.0';
  for (const { module, name, kind } of WebAssembly.Module.imports(wasmModule)) {
    assert.equal(kind, 'function');
    imports[module] ??= {};
    if (module === byteModule && name === '[resource-new]byte-buffer') {
      imports[module][name] = rep => {
        assert.ok(rep && !live.has(rep));
        live.add(rep);
        return rep;
      };
    } else {
      imports[module][name] = () => { throw Error('unexpected resource call: ' + module + ' ' + name); };
    }
  }
  const { exports } = new WebAssembly.Instance(wasmModule, imports);
  const call = (operation, ...args) => exports['wasmc:std/bytes@1.6.0#' + operation](...args);
  const memory = () => new DataView(exports.memory.buffer);
  function resource(rep) {
    assert.ok(live.has(rep));
    return {
      rep,
      [Symbol.dispose]() {
        assert.ok(live.delete(rep));
        call('[dtor]byte-buffer', rep);
      }
    };
  }
  function pass(source) {
    const pointer = exports.cabi_realloc(0, 0, 1, source.length);
    new Uint8Array(exports.memory.buffer, pointer, source.length).set(source);
    return [pointer, source.length];
  }
  function check(pointer, alignment) {
    const view = memory();
    const tag = view.getUint8(pointer);
    if (tag === 1) {
      const payload = ['bounds', 'allocation'][view.getUint8(pointer + alignment)];
      throw Object.assign(new Error(payload), { payload });
    }
    assert.equal(tag, 0);
    return view;
  }
  const bytes = {
    new: () => resource(call('new')),
    fromList: source => resource(call('from-list', ...pass(source))),
    len: buffer => call('len', buffer.rep) >>> 0,
    eq: (left, right) => Boolean(call('eq', left.rep, right.rep)),
    readRange(buffer, offset, length) {
      const pointer = call('read-range', buffer.rep, offset, length);
      try {
        const result = check(pointer, 4);
        const data = result.getUint32(pointer + 4, true);
        const count = result.getUint32(pointer + 8, true);
        return new Uint8Array(exports.memory.buffer, data, count).slice();
      } finally {
        exports['cabi_post_wasmc:std/bytes@1.6.0#read-range'](pointer);
      }
    },
    extendFromList: (buffer, source) => check(call('extend-from-list', buffer.rep, ...pass(source)), 1),
    writeAt: (buffer, offset, source) => check(call('write-at', buffer.rep, offset, ...pass(source)), 1),
    copyWithin: (buffer, source, target, length) => check(call('copy-within', buffer.rep, source, target, length), 1),
    resize: (buffer, length, fill) => check(call('resize', buffer.rep, length, fill), 1),
    truncate: (buffer, length) => call('truncate', buffer.rep, length),
  };
  for (const width of [16, 32, 64]) {
    const alignment = width / 8;
    for (const [letter, sign] of [['u', 'Uint'], ['s', 'Int']]) {
      const read = 'get' + (width === 64 ? 'Big' : '') + sign + width;
      const type = letter + width;
      bytes['read' + type.toUpperCase()] = (buffer, offset, order) => {
        const pointer = call('read-' + type, buffer.rep, offset, Number(order === 'big-endian'));
        return check(pointer, alignment)[read](pointer + alignment, true);
      };
      bytes['write' + type.toUpperCase()] = (buffer, offset, order, value) =>
        check(call('write-' + type, buffer.rep, offset, Number(order === 'big-endian'), value), 1);
    }
  }
  const base64 = {
    tryEncodeStandard: (input, output) => Boolean(exports['wasmc:std/base64@1.6.0#try-encode-standard'](input.rep, output.rep)),
    tryDecodeStandard: (input, output) => Boolean(exports['wasmc:std/base64@1.6.0#try-decode-standard'](input.rep, output.rep)),
  };
  return { bytes, base64, assertReleased: () => assert.equal(live.size, 0, 'all canonical resources were released') };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [artifact, ...extra] = process.argv.slice(2);
  assert.ok(artifact && !extra.length, 'usage: test-std-binary-core.mjs CORE_WASM');
  const wasm = readFileSync(artifact);
  const std = openRawStd(wasm);
  const result = qualifyStdBinary(std);
  std.assertReleased();
  console.log(JSON.stringify({
    ...result, core_sha256: createHash('sha256').update(wasm).digest('hex'),
    canonical_resources_released: true
  }));
}
