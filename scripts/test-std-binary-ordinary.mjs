import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { compile } from '../current/index.mjs';
import { openRawStd } from './test-std-binary-core.mjs';

const [artifact, ...extra] = process.argv.slice(2);
assert.ok(artifact && !extra.length, 'usage: test-std-binary-ordinary.mjs CORE_WASM');
const source = readFileSync(new URL('../examples/current/std-binary/batch.wasmc', import.meta.url), 'utf8');
const compilerWasmBytes = readFileSync(new URL('../current/wasmc_compiler.wasm', import.meta.url));
const compilerSha256 = createHash('sha256').update(compilerWasmBytes).digest('hex');
assert.equal(compilerSha256, '644185647d0a1c5c1ce823e9534f10dcf6fe2733498292f004fbdf4b7c448d20');
const app = new WebAssembly.Module(await compile(source, { compilerWasmBytes }));
const { bytes, assertReleased } = openRawStd(readFileSync(artifact));
const expectedNames = ['append_frame', 'move_header', 'read_word', 'resize_frame', 'write_word'];
const imports = WebAssembly.Module.imports(app);
assert.deepEqual(imports.map(row => row.name).sort(), expectedNames);
assert.ok(imports.every(row => row.kind === 'function' && row.module === 'binary'));

const sample = Uint8Array.from({ length: 1024 * 1024 }, (_, index) => index % 251);
const order = big => big ? 'big-endian' : 'little-endian';
let buffer;
let calls = 0;
const binary = {
  append_frame(size) {
    calls++;
    const length = size >>> 0;
    if (length > sample.length) return 0;
    bytes.extendFromList(buffer, sample.subarray(0, length));
    return 1;
  },
  move_header(source, target, length) {
    calls++;
    bytes.copyWithin(buffer, source, target, length);
    return 1;
  },
  resize_frame(length) {
    calls++;
    bytes.resize(buffer, length, 0);
    return 1;
  },
  write_word(offset, big, value) {
    calls++;
    bytes.writeU64(buffer, offset, order(big), BigInt.asUintN(64, value));
    return 1;
  },
  read_word(offset, big) {
    calls++;
    return bytes.readU64(buffer, offset, order(big));
  },
};
const { exports } = new WebAssembly.Instance(app, { binary });
const marker = 0xfedc_ba98_7654_1234n;
let passed = 0;
const lengths = [9, sample.length];
for (const length of lengths) {
  for (const big of [0, 1]) {
    buffer = bytes.new();
    try {
      assert.equal(BigInt.asUintN(64, exports.run(length, big, marker)), marker);
      assert.equal(bytes.len(buffer), length + 8);
      assert.deepEqual(bytes.readRange(buffer, 0, 5), Uint8Array.of(0, 0, 1, 2, 3));
      const tail = new Uint8Array(8);
      new DataView(tail.buffer).setBigUint64(0, marker, big === 0);
      assert.deepEqual(bytes.readRange(buffer, length - 1, 8), tail);
      passed++;
    } finally {
      buffer[Symbol.dispose]();
    }
  }
}
assert.equal(calls, passed * expectedNames.length);
buffer = bytes.new();
try {
  assert.equal(exports.run(4, 1, marker), 0n);
  assert.equal(exports.run(0xffff_ffff, 1, marker), 0n);
  assert.equal(bytes.len(buffer), 0);
  assert.equal(calls, passed * expectedNames.length + 1);
} finally {
  buffer[Symbol.dispose]();
}
assertReleased();
console.log(JSON.stringify({ accepted: true, scope: 'ordinary WAsmC via explicit test bindings',
  compiler_sha256: compilerSha256, positive_input_bytes: lengths, app_cases: passed,
  negative_cases: 2, std_calls: calls }));
