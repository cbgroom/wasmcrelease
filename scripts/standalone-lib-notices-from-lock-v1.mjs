#!/usr/bin/env node
// Build verbatim third-party notice snapshots for one standalone Lib from its
// exact Cargo.lock. Every registry package is matched to the locally cached
// .crate whose SHA256 equals the lock checksum, then its original LICENSE /
// COPYING / NOTICE / COPYRIGHT files are copied byte-for-byte. Nothing is
// summarized, relicensed or inferred; packages without a shipped license file
// are listed with their declared Cargo license expression and flagged.
//
// usage: node scripts/standalone-lib-notices-from-lock-v1.mjs \
//   --lock <Cargo.lock> --registry-src <dir> --registry-cache <dir> \
//   --rust-copyright <COPYRIGHT-library.html> --title <text> --out <absent dir>
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdir, readFile, readdir, stat, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';

const sha = b => createHash('sha256').update(b).digest('hex');
const args = Object.fromEntries(process.argv.slice(2).reduce((a, v, i, all) => (v.startsWith('--') && a.push([v.slice(2), all[i + 1]]), a), []));
for (const k of ['lock', 'registry-src', 'registry-cache', 'rust-copyright', 'title', 'out']) assert.ok(args[k], 'missing --' + k);
const out = resolve(args.out);
await assert.rejects(stat(out), 'output directory must be absent');
const CHUNK = 240 * 1024;
const NAME = /^(LICEN[CS]E|COPYING|NOTICE|COPYRIGHT|UNLICENSE|AUTHORS)([-._].*)?$/i;

const lock = await readFile(resolve(args.lock), 'utf8');
const packages = [];
for (const block of lock.split('[[package]]').slice(1)) {
  const field = k => (new RegExp('^' + k + ' = "([^"]+)"', 'm').exec(block) || [])[1];
  const name = field('name'), version = field('version'), source = field('source'), checksum = field('checksum');
  if (!source) continue; // workspace member: first-party Lib source
  assert.equal(source, 'registry+https://github.com/rust-lang/crates.io-index', name + ': only crates.io registry sources are supported');
  assert.match(checksum ?? '', /^[0-9a-f]{64}$/, name + ': lock checksum required');
  packages.push({ name, version, checksum });
}
packages.sort((a, b) => (a.name + '@' + a.version < b.name + '@' + b.version ? -1 : 1));

const rows = [], bodies = [];
for (const p of packages) {
  const crate = await readFile(join(resolve(args['registry-cache']), p.name + '-' + p.version + '.crate'));
  assert.equal(sha(crate), p.checksum, p.name + ': cached .crate differs from Cargo.lock checksum');
  const dir = join(resolve(args['registry-src']), p.name + '-' + p.version);
  const manifest = await readFile(join(dir, 'Cargo.toml'), 'utf8');
  const license = (/^license = "([^"]+)"/m.exec(manifest) || [])[1] ?? null;
  const licenseFile = (/^license-file = "([^"]+)"/m.exec(manifest) || [])[1] ?? null;
  const repository = (/^repository = "([^"]+)"/m.exec(manifest) || [])[1] ?? null;
  const names = (await readdir(dir)).filter(n => NAME.test(n) || n === licenseFile).sort();
  const snapshots = [];
  for (const n of names) {
    const s = await stat(join(dir, n));
    if (!s.isFile()) continue;
    const bytes = await readFile(join(dir, n));
    new TextDecoder('utf-8', { fatal: true }).decode(bytes);
    snapshots.push({ path: n, bytes: bytes.length, sha256: sha(bytes) });
    bodies.push({ header: '===== ' + p.name + ' ' + p.version + ' ' + n + ' original snapshot SHA256 ' + sha(bytes) + ' =====\n', bytes });
  }
  rows.push({ name: p.name, version: p.version, crate_sha256: p.checksum, declared_license: license, repository,
    snapshots, shipped_license_file: snapshots.length > 0 });
}
const rust = await readFile(resolve(args['rust-copyright']));
bodies.push({ header: '===== Rust 1.96.0 target library COPYRIGHT-library.html original snapshot SHA256 ' + sha(rust) + ' =====\n', bytes: rust });

const preamble = Buffer.from(args.title + '\n' +
  'Verbatim notice snapshots for every crates.io package in the exact standalone Lib Cargo.lock, plus the Rust 1.96.0 target-library copyright. ' +
  'Each crate was matched to the cached .crate whose SHA256 equals the lock checksum. This inventory transports original notices; it does not change third-party grants or establish legal compatibility.\n\n' +
  JSON.stringify({ schema: 'wasmc.standalone-lib-notice-inventory/v1', packages: rows,
    rust_target_library: { path: 'COPYRIGHT-library.html', bytes: rust.length, sha256: sha(rust) } }, null, 2) + '\n\n');
const stream = Buffer.concat([preamble, ...bodies.flatMap(b => [Buffer.from(b.header), b.bytes, Buffer.from('\n\n')])]);
// Split only at UTF-8 character boundaries.
const chunks = [];
for (let start = 0; start < stream.length;) {
  let end = Math.min(start + CHUNK, stream.length);
  while (end < stream.length && (stream[end] & 0xc0) === 0x80) end--;
  chunks.push(stream.subarray(start, end)); start = end;
}
assert.ok(chunks.length <= 30, 'notice file budget');
await mkdir(out, { recursive: true });
const files = [];
for (const [i, c] of chunks.entries()) {
  const name = 'DEPENDENCY-NOTICES-' + String(i + 1).padStart(3, '0') + '.txt';
  new TextDecoder('utf-8', { fatal: true }).decode(c);
  await writeFile(join(out, name), c);
  files.push({ bytes: c.length, path: 'licenses/' + name, sha256: sha(c) });
}
const input = { schema: 'wasmc.release-notices-input/v1', files };
await writeFile(join(out, 'notices-input.json'), JSON.stringify(input, null, 2) + '\n');
const missing = rows.filter(r => !r.shipped_license_file).map(r => r.name + '@' + r.version + ' (' + r.declared_license + ')');
console.log(JSON.stringify({ packages: rows.length, files: files.length, bytes: stream.length, without_shipped_license_file: missing }, null, 1));
