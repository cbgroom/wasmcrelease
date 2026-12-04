import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { gunzipSync } from 'node:zlib';

const sha = bytes => createHash('sha256').update(bytes).digest('hex');

export function verifyCompilerDelivery(read, previousCompiler, optimizedCompiler) {
  const wasm = read('current/wasmc_compiler.wasm');
  const gzip = read('current/wasmc_compiler.wasm.gz');
  const receipt = JSON.parse(read('current/compiler-delivery-v034.json'));
  assert.equal(receipt.schema, 'wasmc.compiler-delivery-preparation/v1');
  assert.equal(receipt.compatibility, 'wasm2');
  assert.equal(receipt.toolchain.binaryen, 'wasm-opt version 126');
  assert.ok(receipt.toolchain.flags.includes('-Oz'));
  assert.equal(receipt.toolchain.gzip_level, 9);
  assert.deepEqual(receipt.source, previousCompiler);
  assert.equal(sha(wasm), optimizedCompiler.sha256);
  assert.equal(wasm.length, optimizedCompiler.bytes);
  assert.equal(receipt.compiler.path, 'wasmc_compiler.wasm');
  assert.equal(receipt.compiler.sha256, optimizedCompiler.sha256);
  assert.equal(receipt.compiler.bytes, optimizedCompiler.bytes);
  assert.equal(receipt.compiler.imports, 0);
  assert.equal(receipt.compiler.exports, WebAssembly.Module.exports(new WebAssembly.Module(wasm)).length);
  assert.equal(receipt.gzip.path, 'wasmc_compiler.wasm.gz');
  assert.equal(receipt.gzip.bytes, gzip.length);
  assert.equal(receipt.gzip.sha256, sha(gzip));
  assert.equal(receipt.gzip.decoded_sha256, optimizedCompiler.sha256);
  assert.deepEqual(gunzipSync(gzip), wasm, 'gzip must decode to the exact active compiler');
  return receipt;
}
