#!/usr/bin/env node
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { gzipSync, gunzipSync } from 'node:zlib';

const [inputSpec, expectedSha256, outputSpec, ...extra] = process.argv.slice(2);
if (!inputSpec || !/^[0-9a-f]{64}$/.test(expectedSha256 ?? '') || !outputSpec || extra.length) {
  throw new Error('usage: prepare-compiler-delivery.mjs INPUT_WASM INPUT_SHA256 NEW_OUTPUT_DIRECTORY');
}

const inputPath = resolve(inputSpec);
const outputDir = resolve(outputSpec);
const wasmPath = join(outputDir, 'wasmc_compiler.wasm');
const digest = bytes => createHash('sha256').update(bytes).digest('hex');
const identity = bytes => ({ bytes: bytes.length, sha256: digest(bytes) });
const abi = bytes => {
  const wasm = new WebAssembly.Module(bytes);
  const imports = WebAssembly.Module.imports(wasm);
  assert.deepEqual(imports, [], 'compiler must be import-free');
  return WebAssembly.Module.exports(wasm).map(({ name, kind }) => name + ':' + kind).sort();
};

const source = await readFile(inputPath);
assert.equal(digest(source), expectedSha256, 'compiler input digest mismatch');
const exports = abi(source);
for (const name of ['memory:memory', 'wasmc_compile:function', 'wasmc_canonical_host_protocol_version:function']) {
  assert.ok(exports.includes(name), `missing compiler export ${name}`);
}
const binaryen = execFileSync('wasm-opt', ['--version'], { encoding: 'utf8' }).trim();
assert.match(binaryen, /^wasm-opt version 126(?:\s|$)/, 'use the qualified Binaryen 126 optimizer');
const validator = execFileSync('wasm-tools', ['--version'], { encoding: 'utf8' }).trim();
const validate = (path) => execFileSync('wasm-tools', ['validate', '--features', 'wasm2', path], { stdio: 'inherit' });
validate(inputPath);

// The release carrier is stripped. Name the standard features explicitly so
// Binaryen neither assumes MVP nor emits newer typed function references.
const flags = [
  '-Oz', '--mvp-features', '--enable-mutable-globals', '--enable-sign-ext',
  '--enable-nontrapping-float-to-int', '--enable-bulk-memory',
  '--enable-reference-types', '--enable-multivalue', '--enable-simd',
];
await mkdir(outputDir);
try {
  execFileSync('wasm-opt', [...flags, inputPath, '-o', wasmPath], { stdio: 'inherit' });
  assert.deepEqual(await readFile(inputPath), source, 'compiler input changed while optimizing');
  validate(wasmPath);
  const wasm = await readFile(wasmPath);
  assert.deepEqual(abi(wasm), exports, 'compiler export interface changed');
  assert.ok(wasm.length < source.length, 'optimizer did not produce a smaller compiler');

  const gzip = gzipSync(wasm, { level: 9 });
  assert.deepEqual(gunzipSync(gzip), wasm, 'gzip must decode to the exact optimized compiler');
  const receipt = {
    schema: 'wasmc.compiler-delivery-preparation/v1',
    source: identity(source),
    compiler: { path: 'wasmc_compiler.wasm', ...identity(wasm), imports: 0, exports: exports.length },
    gzip: { path: 'wasmc_compiler.wasm.gz', ...identity(gzip), decoded_sha256: digest(wasm) },
    compatibility: 'wasm2',
    toolchain: { binaryen, flags, validator, gzip_level: 9, zlib: process.versions.zlib },
  };
  await writeFile(join(outputDir, receipt.gzip.path), gzip, { flag: 'wx' });
  await writeFile(join(outputDir, 'compiler-delivery.json'), JSON.stringify(receipt, null, 2) + '\n', { flag: 'wx' });
  console.log(JSON.stringify(receipt));
} catch (error) {
  await rm(outputDir, { recursive: true, force: true });
  throw error;
}
