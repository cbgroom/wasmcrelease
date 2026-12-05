import assert from 'node:assert/strict';
import { Buffer } from 'node:buffer';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { checkedCurrentCatalog } from './current-lib-release-v3.mjs';
import { openInstalledStd } from './installed-std.mjs';

const source = `
package local:installed_std_bytes;
interface app {
  enum byte_error { bounds, allocation }

  bulk: func(length: u32, offset: u32) -> result<u32, byte_error> {
    let source: own<byte_buffer> = bytes::new();
    bytes::resize(source, length, 57)?;
    let copy: list<u8> = bytes::read_range(source, offset, length)?;
    let destination: own<byte_buffer> = bytes::from_list(copy);
    bytes::extend_from_list(destination, copy)?;
    bytes::write_at(destination, 0, [7])?;
    bytes::copy_within(destination, 0, 1, length)?;
    if (bytes::count_byte(destination, 7) != 2) { return ok(0); }
    return ok(bytes::count_byte(destination, 57));
  }

  write_at: func(offset: u32) -> result<u32, byte_error> {
    let buffer: own<byte_buffer> = bytes::from_list([57, 57, 57, 57]);
    bytes::write_at(buffer, offset, [0, 0])?;
    return ok(bytes::count_byte(buffer, 57));
  }

  resize_to: func(length: u32) -> result<u32, byte_error> {
    let buffer: own<byte_buffer> = bytes::from_list([57, 57, 57, 57]);
    bytes::resize(buffer, length, 57)?;
    return ok(bytes::len(buffer));
  }
}
world app { export app; }
`;

const widths = [
  ['s16', 's16', -292, 2], ['u16', 'u16', 65_200, 2],
  ['s32', 's32', -292, 4], ['u32', 'u32', 4_277_943_386, 4],
  ['s64', 'i64', -292, 8], ['u64', 'u64', 18_364_758_544_493_064_720n, 8],
];

function numericSource(operation, type, value) {
  return `
package local:installed_std_word;
interface app {
  enum byte_error { bounds, allocation }
  enum byte_order { little_endian, big_endian }
  run: func(length: u32, offset: u32, write_order: byte_order, read_order: byte_order) -> result<${type}, byte_error> {
    let buffer: own<byte_buffer> = bytes::new();
    bytes::resize(buffer, length, 0)?;
    let marker: ${type} = ${value};
    bytes::write_${operation}(buffer, 0, write_order, marker)?;
    bytes::truncate(buffer, length);
    return bytes::read_${operation}(buffer, offset, read_order);
  }
}
world app { export app; }
`;
}

function expectedWord(operation, value, width, reverse) {
  const buffer = Buffer.alloc(8);
  buffer.writeBigUInt64LE(BigInt.asUintN(64, BigInt(value)));
  const bytes = buffer.subarray(0, width);
  if (reverse) bytes.reverse();
  const bits = buffer.readBigUInt64LE();
  if (width === 8) return BigInt.asIntN(64, bits);
  return Number(BigInt.asIntN(operation === 's16' ? 16 : 32, bits));
}

export async function verifyInstalledStdOrdinary({ catalogBytes, catalogSha256, destination, memoryControl = false }) {
  const catalog = checkedCurrentCatalog(catalogBytes, catalogSha256);
  const request = catalog.packages.find(row => row.id === 'wasmc-std');
  assert.equal(request.version, '1.6.0');
  const runner = await openInstalledStd({ catalogBytes, catalogSha256, request, destination });
  try {
    const app = runner.instantiate(source).exports;
    assert.deepEqual(app.write_at(3), [0, 1]);
    assert.deepEqual(app.write_at(2), [2, 0]);
    if (memoryControl) {
      assert.deepEqual(app.resize_to(100 * 1024 * 1024), [1, 1]);
      assert.deepEqual(app.resize_to(5), [5, 0]);
      return { accepted: true, allocation_failure_and_same_instance_retry: true };
    }

    const large = 16_777_219;
    assert.deepEqual(app.bulk(large, 0), [2 * large - 2, 0]);
    assert.deepEqual(app.bulk(large, 1), [0, 1]);
    assert.deepEqual(app.bulk(13, 0), [24, 0]);
    let endianCases = 0;
    for (const [operation, type, marker, width] of widths) {
      const { run } = runner.instantiate(numericSource(operation, type, marker)).exports;
      const success = width === 8 ? [0, 0] : [0];
      for (const order of [0, 1]) {
        assert.deepEqual(run(large, 0, order, order), [expectedWord(operation, marker, width, false), ...success]);
        assert.deepEqual(run(large, 0, order, order ^ 1), [expectedWord(operation, marker, width, true), ...success]);
        assert.deepEqual(run(large, large - width + 1, order, order), width === 8 ? [0n, 0, 1] : [0, 1]);
        endianCases += 3;
      }
    }
    return { accepted: true, installed_std_version: request.version, installed_std_core_sha256: request.delivery.artifact.sha256,
      bytes: large, endian_cases: endianCases, bounds_failure_and_same_instance_retry: true };
  } finally {
    runner.dispose();
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [path, catalogSha256, destination, mode, ...extra] = process.argv.slice(2);
  assert.ok(path && destination && !extra.length && (mode === undefined || mode === '--memory-control'));
  if (mode) assert.ok(process.execArgv.includes('--wasm-max-mem-pages=1280'), 'use the 80 MiB Node runtime memory budget');
  const catalogBytes = await readFile(path);
  console.log(JSON.stringify(await verifyInstalledStdOrdinary({ catalogBytes, catalogSha256, destination, memoryControl: Boolean(mode) })));
}
