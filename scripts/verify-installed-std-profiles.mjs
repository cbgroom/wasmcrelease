import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { checkedCurrentCatalog, hash } from './current-lib-release-v3.mjs';
import { inspectInstalledStd } from './installed-std.mjs';
import { qualifyStdBinary } from './test-std-binary.mjs';

function failure(status) {
  const payload = status === -1 ? 'bounds' : status === -2 ? 'allocation' : null;
  assert.ok(payload, 'unexpected Std Core status: ' + status);
  throw Object.assign(new Error(payload), { payload });
}

function checked(status) {
  if (status !== 0) failure(status);
}

function openLinkedStd({ core, std }) {
  // The packed byte list uses a single u8 field in the shared CoreLib domain.
  const registration = core.type_record_begin(1, 1, 1);
  assert.ok(registration < 0n);
  assert.equal(core.type_record_field(registration, 0, 2, 0, 1), 0);
  const element = core.type_record_finish(registration);
  assert.ok(element < 0n);
  const live = new Set();
  const resource = handle => {
    assert.ok(handle < 0n && !live.has(handle));
    live.add(handle);
    return { handle, [Symbol.dispose]() {
      assert.ok(live.delete(handle));
      assert.equal(std.std_bytes_drop(handle), 0);
    } };
  };
  function withInput(input, call) {
    const list = core.list_new(element);
    assert.ok(list < 0n);
    const view = new DataView(input.buffer, input.byteOffset, input.byteLength);
    try {
      let offset = 0;
      for (; offset + 8 <= input.length; offset += 8)
        assert.equal(core.list_u8_extend_chunk_le(list, element, view.getBigInt64(offset, true), 8), 0);
      if (offset < input.length) {
        let word = 0n;
        const tail = input.subarray(offset);
        for (const byte of [...tail].reverse()) word = (word << 8n) | BigInt(byte);
        assert.equal(core.list_u8_extend_chunk_le(list, element, word, tail.length), 0);
      }
      return call(list);
    } finally {
      assert.equal(core.list_drop(list, element), 0);
    }
  }
  const bytes = {
    new: () => resource(std.std_bytes_new()),
    fromList: input => withInput(input, list => resource(std.std_bytes_from_list(list))),
    len: buffer => Number(std.std_bytes_len(buffer.handle)),
    eq: (left, right) => std.std_bytes_eq(left.handle, right.handle) === 1n,
    readRange(buffer, offset, length) {
      const list = std.std_bytes_read_range(buffer.handle, offset, length);
      if (list >= 0n) failure(255 - Number(list));
      const output = new Uint8Array(length);
      const view = new DataView(output.buffer);
      try {
        assert.equal(core.list_len(list, element), BigInt(length));
        let position = 0;
        for (; position < length; position += 8) {
          const count = Math.min(8, length - position);
          let [bits, status] = core.list_u8_read_chunk_le(list, element, position, count);
          assert.equal(status, 0);
          if (count === 8) view.setBigInt64(position, bits, true);
          else for (let i = 0; i < count; i++, bits >>= 8n) output[position + i] = Number(bits & 255n);
        }
        return output;
      } finally {
        assert.equal(core.list_drop(list, element), 0);
      }
    },
    extendFromList: (buffer, input) => withInput(input, list => checked(std.std_bytes_extend_from_list(buffer.handle, list))),
    writeAt: (buffer, offset, input) => withInput(input, list => checked(std.std_bytes_write_at(buffer.handle, offset, list))),
    copyWithin: (buffer, start, target, length) => checked(std.std_bytes_copy_within(buffer.handle, start, target, length)),
    resize: (buffer, length, fill) => checked(std.std_bytes_resize(buffer.handle, length, fill)),
    truncate: (buffer, length) => checked(std.std_bytes_truncate(buffer.handle, length)),
  };
  for (const kind of ['u16', 's16', 'u32', 's32', 'u64', 's64']) {
    bytes['read' + kind.toUpperCase()] = (buffer, offset, order) => {
      const [value, status] = std['std_bytes_read_' + kind](buffer.handle, offset, Number(order === 'big-endian'));
      checked(status);
      return kind === 'u32' ? value >>> 0 : kind === 'u64' ? BigInt.asUintN(64, value) : value;
    };
    bytes['write' + kind.toUpperCase()] = (buffer, offset, order, value) =>
      checked(std['std_bytes_write_' + kind](buffer.handle, offset, Number(order === 'big-endian'), value));
  }
  return {
    bytes,
    base64: {
      tryEncodeStandard: (input, output) => std.std_base64_try_encode_standard(input.handle, output.handle) === 1n,
      tryDecodeStandard: (input, output) => std.std_base64_try_decode_standard(input.handle, output.handle) === 1n,
    },
    assertReleased: () => assert.equal(live.size, 0),
  };
}

function qualifyMemory({ bytes }, initialLength, maximumPages) {
  assert.ok(process.execArgv.includes('--wasm-max-mem-pages=' + maximumPages), 'runtime memory budget required');
  const buffer = bytes.new();
  try {
    bytes.resize(buffer, initialLength, 0x7d);
    assert.throws(() => bytes.resize(buffer, (maximumPages + 1) * 65536, 0xff),
      error => error.payload === 'allocation');
    assert.equal(bytes.len(buffer), initialLength);
    for (let offset = 0; offset < initialLength; offset += 65536) {
      const count = Math.min(65536, initialLength - offset);
      assert.deepEqual(bytes.readRange(buffer, offset, count), new Uint8Array(count).fill(0x7d));
    }
    bytes.resize(buffer, initialLength + 3, 0xa5);
    assert.deepEqual(bytes.readRange(buffer, initialLength - 1, 4), Uint8Array.of(0x7d, 0xa5, 0xa5, 0xa5));
    return { accepted: true, memory_budget_bytes: maximumPages * 65536, buffer_bytes: initialLength,
      allocation_failure_preserved_buffer_and_retry: true };
  } finally {
    buffer[Symbol.dispose]();
  }
}

async function qualifyComponent(component, jcoPath, jcoSha, memory) {
  assert.match(jcoSha, /^[0-9a-f]{64}$/);
  assert.equal(hash(await readFile(jcoPath)), jcoSha, 'component test tool digest');
  const stage = await mkdtemp(join(tmpdir(), 'wasmc-installed-std-component-'));
  try {
    const input = join(stage, 'std.wasm');
    await writeFile(input, component, { flag: 'wx' });
    const command = spawnSync(process.execPath, [jcoPath, 'transpile', input, '-o', stage], { encoding: 'utf8', timeout: 120000 });
    if (command.error) throw command.error;
    assert.equal(command.status, 0, command.stderr);
    const bindings = await import(pathToFileURL(join(stage, 'std.js')));
    const result = memory ? qualifyMemory(bindings, 8 * 1024 * 1024, 224) : qualifyStdBinary(bindings, 16_777_219);
    return { ...result, component_sha256: hash(component), jco_cli_sha256: jcoSha };
  } finally {
    await rm(stage, { recursive: true, force: true });
  }
}

const [catalogPath, catalogSha256, destination, profile, jcoPath, jcoSha, ...extra] = process.argv.slice(2);
assert.ok(catalogPath && destination && !extra.length && ['core', 'core-memory', 'component', 'component-memory'].includes(profile),
  'usage: verify-installed-std-profiles.mjs CATALOG CATALOG_SHA256 DESTINATION PROFILE [JCO_CLI JCO_CLI_SHA256]');
const memory = profile.endsWith('-memory');
const catalogBytes = await readFile(catalogPath);
const catalog = checkedCurrentCatalog(catalogBytes, catalogSha256);
const request = catalog.packages.find(row => row.id === 'wasmc-std');
assert.equal(request.version, '1.6.0');
const installed = await inspectInstalledStd({ catalogBytes, catalogSha256, request, destination });
if (profile.startsWith('core')) {
  assert.ok(!jcoPath && !jcoSha);
  const linked = openLinkedStd(installed.instantiateCore());
  const result = memory ? qualifyMemory(linked, 16_777_219, 1280) : qualifyStdBinary(linked, 16_777_219);
  linked.assertReleased();
  console.log(JSON.stringify({ ...result, core_sha256: installed.coreSha256, installed_profile: profile }));
} else {
  assert.ok(jcoPath && jcoSha, 'the selected Component test tool and its digest are required');
  console.log(JSON.stringify({ ...await qualifyComponent(installed.componentBytes, resolve(jcoPath), jcoSha, memory), installed_profile: profile }));
}
