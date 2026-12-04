import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { openRawStd } from './test-std-binary-core.mjs';

const budgetPages = 224;
assert.ok(process.execArgv.includes(`--wasm-max-mem-pages=${budgetPages}`),
  'run with Node --wasm-max-mem-pages=224');
const [artifact, bindingPath] = process.argv.slice(2);
assert.ok(artifact, 'supply the Core artifact and optionally the Component JS bindings');

const size = 8 * 1024 * 1024;
const allocation = error => error.payload === 'allocation';
const cases = {
  resize(bytes, buffer) {
    bytes.resize(buffer, size, 0x61);
    bytes.resize(buffer, size + 8, 0x7d);
    assert.equal(bytes.len(buffer), size + 8);
    assert.deepEqual(bytes.readRange(buffer, size - 1, 3), Uint8Array.of(0x61, 0x7d, 0x7d));

    assert.throws(() => bytes.resize(buffer, 16 * 1024 * 1024, 0), allocation);
    assert.equal(bytes.len(buffer), size + 8);
    assert.deepEqual(bytes.readRange(buffer, size - 1, 3), Uint8Array.of(0x61, 0x7d, 0x7d));
    bytes.resize(buffer, size + 9, 0x80);
    assert.equal(bytes.readRange(buffer, size + 8, 1)[0], 0x80);
  },
  appendSmall(bytes, buffer) {
    bytes.resize(buffer, size, 0x61);
    bytes.extendFromList(buffer, Uint8Array.of(0x7d, 0x7e));
    assert.equal(bytes.len(buffer), size + 2);
    assert.deepEqual(bytes.readRange(buffer, size - 1, 3), Uint8Array.of(0x61, 0x7d, 0x7e));
    const additional = new Uint8Array(size / 2);
    assert.throws(() => bytes.extendFromList(buffer, additional), allocation);
    assert.equal(bytes.len(buffer), size + 2);
    assert.deepEqual(bytes.readRange(buffer, size - 1, 3), Uint8Array.of(0x61, 0x7d, 0x7e));
    bytes.extendFromList(buffer, Uint8Array.of(0x80));
    assert.equal(bytes.readRange(buffer, size + 2, 1)[0], 0x80);
  },
  appendToEmpty(bytes, buffer) {
    bytes.extendFromList(buffer, new Uint8Array(size).fill(0xa6));
    assert.equal(bytes.len(buffer), size);
    assert.equal(bytes.readRange(buffer, 0, 1)[0], 0xa6);
    assert.equal(bytes.readRange(buffer, size - 1, 1)[0], 0xa6);
  },
};

function qualify(name, bytes) {
  for (const [operation, run] of Object.entries(cases)) {
    const buffer = bytes.new();
    try {
      run(bytes, buffer);
    } catch (error) {
      throw new Error(`${name} ${operation} failed inside a 14 MiB runtime`, { cause: error });
    } finally {
      buffer[Symbol.dispose]();
    }
  }
}

const core = readFileSync(artifact);
const raw = openRawStd(core);
qualify('Core', raw.bytes);
raw.assertReleased();
if (bindingPath) {
  const { bytes } = await import(pathToFileURL(resolve(bindingPath)));
  qualify('Component', bytes);
}
console.log(JSON.stringify({
  accepted: true,
  runtime_limit_bytes: budgetPages * 65536,
  core_sha256: createHash('sha256').update(core).digest('hex'),
  core: true,
  component: Boolean(bindingPath),
  buffer_bytes: size,
  resize_and_small_append_fit: true,
  large_append_to_empty_fits: true,
  real_allocation_failure_atomic_with_retry: true,
}));
