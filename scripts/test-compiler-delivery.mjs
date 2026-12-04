#!/usr/bin/env node
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { once } from 'node:events';
import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { join } from 'node:path';
import { gunzipSync } from 'node:zlib';
import { loadWasmcBrowserCompiler } from '../current/index.mjs';

const [directory, receiptName = 'compiler-delivery.json'] = process.argv.slice(2);
if (!directory) throw new Error('usage: test-compiler-delivery.mjs PREPARED_DIRECTORY [RECEIPT_NAME]');

const digest = bytes => createHash('sha256').update(bytes).digest('hex');
const receipt = JSON.parse(await readFile(join(directory, receiptName), 'utf8'));
assert.equal(receipt.schema, 'wasmc.compiler-delivery-preparation/v1');
const wasm = await readFile(join(directory, 'wasmc_compiler.wasm'));
const gzip = await readFile(join(directory, 'wasmc_compiler.wasm.gz'));
assert.equal(wasm.length, receipt.compiler.bytes);
assert.equal(gzip.length, receipt.gzip.bytes);
assert.equal(digest(wasm), receipt.compiler.sha256);
assert.equal(digest(gzip), receipt.gzip.sha256);
assert.equal(receipt.gzip.decoded_sha256, receipt.compiler.sha256);
assert.deepEqual(gunzipSync(gzip), wasm);
const corpus = JSON.parse(await readFile(new URL('../examples/current/corpus.json', import.meta.url), 'utf8'));

const deliveries = [];
const server = createServer((request, response) => {
  const wantsGzip = request.headers['accept-encoding']?.split(',').some(part => part.trim() === 'gzip');
  const bytes = wantsGzip ? gzip : wasm;
  const headers = {
    'content-type': 'application/wasm',
    'content-length': bytes.length,
    vary: 'Accept-Encoding',
    connection: 'close',
  };
  if (wantsGzip) headers['content-encoding'] = 'gzip';
  deliveries.push(wantsGzip ? 'gzip' : 'identity');
  response.writeHead(200, headers).end(bytes);
});
server.listen(0, '127.0.0.1');
await once(server, 'listening');
try {
  const url = `http://127.0.0.1:${server.address().port}/wasmc_compiler.wasm`;
  const compiler = await loadWasmcBrowserCompiler(url);
  try {
    for (const entry of corpus) {
      const result = compiler.compile(entry.source);
      assert.equal(digest(result), entry.sha256, entry.id);
      if (entry.oracle) {
        const guest = new WebAssembly.Instance(new WebAssembly.Module(result), {});
        const args = entry.oracle.args.map(arg => typeof arg === 'string' && arg.endsWith('n') ? BigInt(arg.slice(0, -1)) : arg);
        assert.equal(String(guest.exports[entry.oracle.export](...args)), entry.oracle.expected_stdout, entry.id);
      }
    }
    const invalid = compiler.compileDetailed('package local:bad; interface bad { ??? }');
    assert.equal(invalid.ok, false, 'invalid source must return a diagnostic');
  } finally {
    compiler.dispose();
  }

  const identity = await fetch(url, { headers: { 'accept-encoding': 'identity' } });
  assert.equal(identity.status, 200);
  assert.equal(identity.headers.get('content-encoding'), null);
  assert.deepEqual(Buffer.from(await identity.arrayBuffer()), wasm);
  assert.deepEqual(deliveries, ['gzip', 'identity']);
} finally {
  await new Promise((resolve, reject) => server.close(error => error ? reject(error) : resolve()));
}
console.log(JSON.stringify({ accepted: true, compiler_sha256: digest(wasm), deliveries, byte_identical_programs: corpus.length }));
