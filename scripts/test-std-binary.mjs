import assert from 'node:assert/strict';
import { resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

export function qualifyStdBinary({ bytes, base64 }, payloadBytes = 1024 * 1024) {
  const bounds = error => error.payload === 'bounds';

  const payload = Uint8Array.from({ length: payloadBytes }, (_, index) => index % 251);
  const buffer = bytes.fromList(payload);
  const encoded = bytes.new();
  const decoded = bytes.new();
  try {
    assert.equal(bytes.len(buffer), payload.length);
    assert.deepEqual(bytes.readRange(buffer, 0, payload.length), payload);
    assert.deepEqual(bytes.readRange(buffer, payload.length, 0), new Uint8Array());
    assert.throws(() => bytes.readRange(buffer, 0xffff_ffff, 2), bounds);
    assert.equal(base64.tryEncodeStandard(buffer, encoded), true);
    assert.equal(base64.tryDecodeStandard(encoded, decoded), true);
    assert.equal(bytes.eq(decoded, buffer), true);

    bytes.extendFromList(buffer, payload);
    assert.equal(bytes.len(buffer), payload.length * 2);
    assert.deepEqual(bytes.readRange(buffer, payload.length - 2, 4),
      Uint8Array.of(...payload.subarray(-2), ...payload.subarray(0, 2)));
    bytes.truncate(buffer, 8);
    const expected = payload.slice(0, 8);
    for (const [source, target] of [[0, 2], [2, 0], [1, 1]]) {
      bytes.copyWithin(buffer, source, target, 4);
      expected.copyWithin(target, source, source + 4);
      assert.deepEqual(bytes.readRange(buffer, 0, expected.length), expected);
    }
    assert.throws(() => bytes.copyWithin(buffer, 0, 7, 2), bounds);
    assert.throws(() => bytes.writeAt(buffer, 7, Uint8Array.of(9, 9)), bounds);
    assert.deepEqual(bytes.readRange(buffer, 0, expected.length), expected);
    bytes.writeAt(buffer, 3, Uint8Array.of(0xff, 0, 0x80));
    expected.set(Uint8Array.of(0xff, 0, 0x80), 3);
    assert.deepEqual(bytes.readRange(buffer, 0, expected.length), expected);
    bytes.resize(buffer, 19, 0xab);
    assert.deepEqual(bytes.readRange(buffer, 8, 11), new Uint8Array(11).fill(0xab));
    bytes.resize(buffer, 9, 0);
    bytes.truncate(buffer, 20);
    assert.equal(bytes.len(buffer), 9);
    const beforeFailure = bytes.readRange(buffer, 0, 9);
    assert.throws(() => bytes.resize(buffer, 0xffff_ffff, 0), error => error.payload === 'allocation');
    assert.deepEqual(bytes.readRange(buffer, 0, 9), beforeFailure);
    bytes.resize(buffer, 10, 0x5a);
    assert.deepEqual(bytes.readRange(buffer, 0, 10), Uint8Array.of(...beforeFailure, 0x5a));
    bytes.truncate(buffer, 9);

    const fields = [
      ['U16', 'Uint16', 2, [0, 0x8001, 0xffff]],
      ['S16', 'Int16', 2, [-0x8000, -2, 0x7fff]],
      ['U32', 'Uint32', 4, [0, 0x8001_23fe, 0xffff_ffff]],
      ['S32', 'Int32', 4, [-0x8000_0000, -2, 0x7fff_ffff]],
      ['U64', 'BigUint64', 8, [0n, 0x8001_2345_6789_abcdn, 0xffff_ffff_ffff_ffffn]],
      ['S64', 'BigInt64', 8, [-0x8000_0000_0000_0000n, -2n, 0x7fff_ffff_ffff_ffffn]],
    ];
    let numericCases = 0;
    for (const [name, viewName, length, values] of fields) {
      const expectedBytes = new Uint8Array(length);
      const view = new DataView(expectedBytes.buffer);
      for (const order of ['little-endian', 'big-endian']) {
        for (const value of values) {
          view['set' + viewName](0, value, order === 'little-endian');
          bytes['write' + name](buffer, 1, order, value);
          assert.deepEqual(bytes.readRange(buffer, 1, length), expectedBytes);
          assert.equal(bytes['read' + name](buffer, 1, order), value);
          assert.throws(() => bytes['read' + name](buffer, 2 + 8 - length, order), bounds);
          assert.throws(() => bytes['write' + name](buffer, 2 + 8 - length, order, value), bounds);
          assert.deepEqual(bytes.readRange(buffer, 1, length), expectedBytes);
          numericCases++;
        }
      }
    }
    return { accepted: true, bulk_input_bytes: payload.length, retained_bytes: payload.length * 2,
      numeric_cases: numericCases, unaligned: true, overlapping_copy: true,
      bounds_preserved_buffer: true, allocation_failure_preserved_buffer: true };
  } finally {
    for (const value of [decoded, encoded, buffer]) value[Symbol.dispose]();
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [bindingPath, ...extra] = process.argv.slice(2);
  assert.ok(bindingPath && !extra.length, 'usage: test-std-binary.mjs COMPONENT_JS_BINDINGS');
  const bindings = await import(pathToFileURL(resolve(bindingPath)));
  console.log(JSON.stringify(qualifyStdBinary(bindings)));
}
