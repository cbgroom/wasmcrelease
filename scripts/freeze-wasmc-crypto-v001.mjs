#!/usr/bin/env node
// Freeze the standalone wasmc-crypto 0.0.1 bundle: release.json identities,
// complete manifest.json inventory and bundle SHA256SUMS. Idempotent; reruns
// must produce identical bytes for unchanged inputs.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile, readdir, stat, writeFile } from 'node:fs/promises';
import { join, relative } from 'node:path';

const dir = join(process.cwd(), 'lib-releases/wasmc-crypto/0.0.1');
const sha = b => createHash('sha256').update(b).digest('hex');
async function walk(d) {
  const out = [];
  for (const e of (await readdir(d, { withFileTypes: true })).sort((a, b) => (a.name < b.name ? -1 : 1))) {
    if (e.name === '.DS_Store' || e.name === 'target') continue;
    const p = join(d, e.name);
    assert.ok(!e.isSymbolicLink(), 'symlink rejected: ' + p);
    if (e.isDirectory()) out.push(...await walk(p)); else if (e.isFile()) out.push(relative(dir, p).split('\\').join('/'));
  }
  return out;
}
const ident = async path => { const b = await readFile(join(dir, path)); const m = (await stat(join(dir, path))).mode & 0o111 ? '0755' : '0644'; return { path, bytes: b.length, sha256: sha(b), mode: m }; };
const receipt = JSON.parse(await readFile(join(dir, 'authoring/refresh-receipt.json')));
assert.equal(receipt.accepted, true);
const row = receipt.rows.find(r => r.id === 'wasmc-crypto');
const rootManifest = await ident('root/lib.json');
assert.equal(rootManifest.sha256, row.manifest_sha256, 'Root manifest differs from the accepted refresh receipt');
const core = await ident('root/artifact.wasm'), component = await ident('root/component.wasm');
assert.equal(core.sha256, row.artifact_sha256); assert.equal(component.sha256, row.component_sha256);
const release = {
  schema: 'wasmc.standalone-lib-release/v1', id: 'wasmc-crypto', version: '0.0.1', tag: 'wasmc-crypto-v0.0.1', latest: false,
  compatible_release: 'v0.0.31',
  scope: 'standalone additive import-free cryptographic primitive Lib; existing current catalog, LibSearch index, compiler, CoreLib, Host contracts, TLS Roots and channels unchanged',
  APIs: 16, profile: 'value', imports: { core: 0, component: 0 },
  root_manifest: rootManifest, root_core: core, root_component: component, root_wit: await ident('root/lib.wit'),
  root_inventory_sha256: row.root_inventory_sha256, refresh_fingerprint: receipt.fingerprint,
  producer: { source: 'private WAsmC Source 05696756c6a5252e62ab18a0fdfce34e63c37658 (v0.0.31 compiler source) built in maintainer custody', sha256: receipt.producer.sha256, command: 'wasmc lib build + wasmc lib verify via scripts/lib-refresh-v2.mjs' },
  toolchain: { rustc: receipt.toolchain.rustc.split('\n')[0], target: receipt.toolchain.target },
  cargo_lock: await ident('authoring/Cargo.lock'),
  rust_dependencies: { 'sha2': '0.10.9', 'hmac': '0.12.1', 'hkdf': '0.12.4', 'aes-gcm': '0.10.3', 'p256': '0.13.2', 'ecdsa': '0.16.9', 'zeroize': '1.9.1', 'wit-bindgen': '0.62.0' },
  license: 'WAsmC Research-Only Non-Commercial License 1.0 (root/LICENSE); third-party notices retain original licenses (root/licenses/)',
  qualification: '.agents/workstreams/WS-20261201-wasmc-crypto-v1/qualification',
  nonclaims: ['ordinary .wasmc source calls through the canonical Host SDK', 'admission into the v0.0.31 current catalog or LibSearch index',
    'key generation, randomness or key custody', 'mobile or physical-device execution', 'independent formal audit of the RustCrypto crates', 'production readiness'],
};
await writeFile(join(dir, 'release.json'), JSON.stringify(release, null, 2) + '\n');
const files = (await walk(dir)).filter(p => !['manifest.json', 'SHA256SUMS'].includes(p));
await writeFile(join(dir, 'manifest.json'), JSON.stringify({ schema: 'wasmc.complete-lib-bundle/v1', id: 'wasmc-crypto', version: '0.0.1',
  files: await Promise.all(files.map(ident)) }, null, 2) + '\n');
const all = (await walk(dir)).filter(p => p !== 'SHA256SUMS');
const sums = [];
for (const p of all) sums.push(sha(await readFile(join(dir, p))) + '  ' + p);
await writeFile(join(dir, 'SHA256SUMS'), sums.join('\n') + '\n');
console.log(JSON.stringify({ files: all.length + 1, manifest_sha256: sha(await readFile(join(dir, 'manifest.json'))), release_sha256: sha(await readFile(join(dir, 'release.json'))), sha256sums_sha256: sha(await readFile(join(dir, 'SHA256SUMS'))) }));
