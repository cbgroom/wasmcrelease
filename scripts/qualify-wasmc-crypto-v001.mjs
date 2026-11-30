#!/usr/bin/env node
// Maintainer Q1 for wasmc-crypto 0.0.1 on the exact generated Core artifact:
//  - C2SP Wycheproof (pinned commit + per-file SHA256) for AES-GCM, HMAC,
//    HKDF, ECDH P-256 and ECDSA P-256 (P1363 and DER);
//  - differential agreement with Node's bundled OpenSSL (node:crypto; the
//    exact version is recorded in environment.openssl) on seeded
//    synthetic inputs, both directions for AEAD, ECDH and ECDSA;
//  - conformance with the repository's generic canonical-ABI CoreCaller;
//  - seeded malformed-input fuzzing that must never trap.
// usage: node scripts/qualify-wasmc-crypto-v001.mjs --bundle <dir> --wycheproof <repo> --out <file>
import assert from 'node:assert/strict';
import { createCipheriv, createDecipheriv, createECDH, createHash, createHmac, createPrivateKey, createPublicKey, hkdfSync, sign as osign, verify as overify } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { cpus, platform, arch, totalmem, release } from 'node:os';
import { readFile, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { CoreCaller, bool, list, result, u32, u8 } from './lib-refresh-test-abi-v2.mjs';

const arg = k => { const i = process.argv.indexOf('--' + k); assert.ok(i > 0, 'missing --' + k); return process.argv[i + 1]; };
const bundle = resolve(arg('bundle')), wyche = resolve(arg('wycheproof')), out = resolve(arg('out'));
const { CryptoCore, ERRORS, SIGNATURES } = await import(join(bundle, 'crypto-core.mjs'));
const sha = b => createHash('sha256').update(b).digest('hex');
const H = h => Buffer.from(h, 'hex'), hex = b => Buffer.from(b).toString('hex');

const WYCHEPROOF_COMMIT = 'c0cfeee0654850a5f407628a00381e6e685227cd';
const WYCHEPROOF_FILES = ['aes_gcm_test', 'hmac_sha256_test', 'hkdf_sha256_test', 'ecdh_secp256r1_ecpoint_test',
  'ecdsa_secp256r1_sha256_p1363_test', 'ecdsa_secp256r1_sha256_test'];
assert.equal(execFileSync('git', ['-C', wyche, 'rev-parse', 'HEAD']).toString().trim(), WYCHEPROOF_COMMIT, 'Wycheproof commit pin');

const artifact = await readFile(join(bundle, 'root/artifact.wasm'));
const manifest = JSON.parse(await readFile(join(bundle, 'root/lib.json')));
assert.equal(sha(artifact), manifest.artifact.sha256);
const module = new WebAssembly.Module(artifact);
const core = new CryptoCore(module);
const c = (n, ...a) => core.call(n, ...a);
const evidence = { schema: 'wasmc-crypto.q1/v1', artifact_sha256: manifest.artifact.sha256, manifest_sha256: sha(await readFile(join(bundle, 'root/lib.json'))),
  environment: { node: process.version, v8: process.versions.v8, openssl: process.versions.openssl, platform: platform(), arch: arch(), os_release: release(), cpu: cpus()[0]?.model, cpus: cpus().length, memory_bytes: totalmem() },
  wycheproof: { repository: 'https://github.com/C2SP/wycheproof', commit: WYCHEPROOF_COMMIT, files: {} }, sections: {}, failures: [] };
const fail = (section, detail) => { if (evidence.failures.length < 200) evidence.failures.push({ section, ...detail }); };
const tally = name => (evidence.sections[name] ??= { pass: 0, fail: 0, notes: {} });
const note = (name, key) => { const t = tally(name); t.notes[key] = (t.notes[key] ?? 0) + 1; };
const record = (name, okay, detail) => { const t = tally(name); if (okay) t.pass++; else { t.fail++; fail(name, detail); } };

async function wy(file) {
  const bytes = await readFile(join(wyche, 'testvectors_v1', file + '.json'));
  evidence.wycheproof.files[file] = { sha256: sha(bytes), bytes: bytes.length };
  return JSON.parse(bytes);
}
const N = BigInt('0xffffffff00000000ffffffffffffffffbce6faada7179e84f3b9cac2fc632551');
const scalar32 = h => { const v = BigInt('0x' + (h || '0')); return v > 0n && v < N ? H(v.toString(16).padStart(64, '0')) : null; };

// ---- Wycheproof AES-GCM
for (const g of (await wy('aes_gcm_test')).testGroups) for (const t of g.tests) {
  const name = 'wycheproof-aes-gcm', key = H(t.key), iv = H(t.iv), aad = H(t.aad), msg = H(t.msg), sealed = Buffer.concat([H(t.ct), H(t.tag)]);
  const id = { tcId: t.tcId, keySize: g.keySize, ivSize: g.ivSize, tagSize: g.tagSize, result: t.result };
  // Unsupported parameter sets (AES-192, non-96-bit nonce) must be rejected
  // in both directions with a parameter error; the nonce is validated first.
  if (g.keySize !== 128 && g.keySize !== 256 || g.ivSize !== 96) {
    const r = c('aes-gcm-decrypt', key, iv, aad, sealed), e = c('aes-gcm-encrypt', key, iv, aad, msg);
    const expected = g.ivSize !== 96 ? 'invalid-nonce' : 'invalid-key';
    record(name, r.err === expected && e.err === expected, { ...id, got: [r.err ?? 'ok', e.err ?? 'ok'] });
    note(name, g.ivSize !== 96 ? 'non-96-bit-nonce-rejected' : 'aes-192-key-rejected'); continue;
  }
  if (g.tagSize !== 128) { const r = c('aes-gcm-decrypt', key, iv, aad, sealed); record(name, !r.ok, { ...id, got: 'accepted-truncated-tag' }); note(name, 'truncated-tag-never-accepted'); continue; }
  const d = c('aes-gcm-decrypt', key, iv, aad, sealed);
  if (t.result === 'valid') {
    const e = c('aes-gcm-encrypt', key, iv, aad, msg);
    record(name, e.ok && hex(e.ok) === hex(sealed) && d.ok && hex(d.ok) === t.msg, { ...id, enc: e.err, dec: d.err });
  } else record(name, d.err === 'authentication-failed' || d.err === 'invalid-length', { ...id, got: d.err ?? 'ACCEPTED' });
}
// ---- Wycheproof HMAC-SHA256
for (const g of (await wy('hmac_sha256_test')).testGroups) for (const t of g.tests) {
  const name = 'wycheproof-hmac-sha256', key = H(t.key), msg = H(t.msg), mac = c('hmac-sha256', key, msg);
  const prefixMatch = mac.ok && hex(mac.ok).startsWith(t.tag) && t.tag.length > 0;
  const id = { tcId: t.tcId, tagSize: g.tagSize, result: t.result };
  if (g.tagSize === 256) {
    const v = c('hmac-sha256-verify', key, msg, H(t.tag));
    if (t.result === 'valid') record(name, prefixMatch && v.ok === true, id);
    else record(name, !prefixMatch && v.ok !== true, { ...id, got: v });
  } else {
    note(name, 'truncated-tag-compared-by-prefix');
    record(name, t.result === 'valid' ? prefixMatch : !prefixMatch, id);
    const v = c('hmac-sha256-verify', key, msg, H(t.tag));
    record(name, v.err === 'invalid-length', { ...id, truncated_verify: v });
  }
}
// ---- Wycheproof HKDF-SHA256
for (const g of (await wy('hkdf_sha256_test')).testGroups) for (const t of g.tests) {
  const name = 'wycheproof-hkdf-sha256', r = c('hkdf-sha256', H(t.salt), H(t.ikm), H(t.info), t.size);
  const id = { tcId: t.tcId, size: t.size, result: t.result };
  if (t.result === 'valid') record(name, r.ok && hex(r.ok) === t.okm, { ...id, got: r.err });
  else record(name, r.err === 'invalid-length', { ...id, got: r.err ?? 'ok' });
}
// ---- Wycheproof ECDH P-256 (SEC1 points)
for (const g of (await wy('ecdh_secp256r1_ecpoint_test')).testGroups) for (const t of g.tests) {
  const name = 'wycheproof-ecdh-p256', d = scalar32(t.private), id = { tcId: t.tcId, result: t.result, flags: t.flags };
  if (!d) { note(name, 'private-outside-range-skipped'); continue; }
  const r = c('p256-ecdh', d, H(t.public));
  if (t.result === 'valid') record(name, r.ok && hex(r.ok) === t.shared, { ...id, got: r.err });
  else if (t.result === 'invalid') record(name, r.err === 'invalid-public-key', { ...id, got: r.err ?? 'ACCEPTED' });
  else { note(name, 'acceptable:' + (r.ok ? (hex(r.ok) === t.shared ? 'accepted-correct' : 'accepted-WRONG') : r.err)); record(name, !r.ok || hex(r.ok) === t.shared, id); }
}
// ---- Wycheproof ECDSA P-256 / SHA-256 raw r||s and DER
for (const g of (await wy('ecdsa_secp256r1_sha256_p1363_test')).testGroups) {
  const pub = H(g.publicKey.uncompressed);
  for (const t of g.tests) {
    const name = 'wycheproof-ecdsa-p256-p1363', r = c('p256-ecdsa-verify', pub, H(t.msg), H(t.sig)), id = { tcId: t.tcId, result: t.result, comment: t.comment };
    if (t.result === 'valid') record(name, r.ok === true, { ...id, got: r });
    else record(name, r.ok !== true, { ...id, got: 'ACCEPTED' });
  }
}
for (const g of (await wy('ecdsa_secp256r1_sha256_test')).testGroups) {
  const pub = H(g.publicKey.uncompressed);
  for (const t of g.tests) {
    const name = 'wycheproof-ecdsa-p256-der', raw = c('p256-signature-from-der', H(t.sig)), id = { tcId: t.tcId, result: t.result, comment: t.comment };
    const accepted = raw.ok ? c('p256-ecdsa-verify', pub, H(t.msg), raw.ok).ok === true : false;
    if (t.result === 'valid') record(name, accepted, { ...id, der: raw.err });
    else { record(name, !accepted, { ...id, got: 'ACCEPTED' }); if (raw.err) note(name, 'invalid-der-rejected-by-parser'); }
  }
}

// ---- Differential agreement with OpenSSL via node:crypto (seeded synthetic inputs)
let counter = 0;
const rnd = n => { const parts = []; let have = 0; while (have < n) { const b = createHash('sha512').update('wasmc-crypto-q1-seed:' + counter++).digest(); parts.push(b); have += b.length; } return Buffer.concat(parts).subarray(0, n); };
const rint = (lo, hi) => lo + (rnd(4).readUInt32BE(0) % (hi - lo + 1));
const diff = (name, okay, detail) => record('openssl-diff-' + name, okay, detail);
for (const n of [...Array(258).keys(), 1000, 4095, 4096, 65536, 1 << 20, 4 << 20]) {
  const m = rnd(n);
  for (const [api, alg] of [['sha256', 'sha256'], ['sha384', 'sha384'], ['sha512', 'sha512']]) diff('sha2', hex(c(api, m).ok) === createHash(alg).update(m).digest('hex'), { api, n });
}
for (let i = 0; i < 300; i++) {
  const key = rnd(rint(0, 200)), msg = rnd(rint(0, 3000));
  const tag = createHmac('sha256', key).update(msg).digest();
  diff('hmac', hex(c('hmac-sha256', key, msg).ok) === hex(tag) && c('hmac-sha256-verify', key, msg, tag).ok === true, { i });
  const salt = rnd(rint(0, 80)), ikm = rnd(rint(1, 80)), info = rnd(rint(0, 80)), L = rint(1, 8160);
  diff('hkdf', hex(c('hkdf-sha256', salt, ikm, info, L).ok) === hex(Buffer.from(hkdfSync('sha256', ikm, salt, info, L))), { i, L });
}
for (let i = 0; i < 300; i++) {
  const key = rnd(i % 2 ? 16 : 32), iv = rnd(12), aad = rnd(rint(0, 64)), pt = rnd(rint(0, 5000));
  const ci = createCipheriv(key.length === 16 ? 'aes-128-gcm' : 'aes-256-gcm', key, iv); ci.setAAD(aad);
  const sealed = Buffer.concat([ci.update(pt), ci.final(), ci.getAuthTag()]);
  diff('aes-gcm-encrypt', hex(c('aes-gcm-encrypt', key, iv, aad, pt).ok) === hex(sealed), { i });
  diff('aes-gcm-decrypt-openssl-sealed', hex(c('aes-gcm-decrypt', key, iv, aad, sealed).ok) === hex(pt), { i });
  const lib = c('aes-gcm-encrypt', key, iv, aad, pt).ok, de = createDecipheriv(key.length === 16 ? 'aes-128-gcm' : 'aes-256-gcm', key, iv);
  de.setAAD(aad); de.setAuthTag(Buffer.from(lib.subarray(lib.length - 16)));
  diff('aes-gcm-openssl-decrypts-lib', hex(Buffer.concat([de.update(lib.subarray(0, lib.length - 16)), de.final()])) === hex(pt), { i });
}
const jwk = (d, pub) => ({ kty: 'EC', crv: 'P-256', d: d.toString('base64url'), x: pub.subarray(1, 33).toString('base64url'), y: pub.subarray(33).toString('base64url') });
for (let i = 0; i < 200; i++) {
  const d1 = scalar32(hex(rnd(32))), d2 = scalar32(hex(rnd(32)));
  if (!d1 || !d2) { note('openssl-diff-p256', 'scalar-out-of-range-skipped'); continue; }
  const e1 = createECDH('prime256v1'); e1.setPrivateKey(d1); const e2 = createECDH('prime256v1'); e2.setPrivateKey(d2);
  const p1 = e1.getPublicKey(), p2 = e2.getPublicKey();
  diff('p256-public-key', hex(c('p256-public-key', d1).ok) === hex(p1), { i });
  const secret = e1.computeSecret(p2);
  diff('p256-ecdh', hex(c('p256-ecdh', d1, p2).ok) === hex(secret), { i });
  const compressed = e2.getPublicKey(undefined, 'compressed');
  diff('p256-ecdh-compressed', hex(c('p256-ecdh', d1, compressed).ok) === hex(secret), { i });
  const priv = createPrivateKey({ key: jwk(d1, p1), format: 'jwk' }), pub = createPublicKey({ key: { ...jwk(d1, p1), d: undefined }, format: 'jwk' });
  const msg = rnd(rint(0, 512));
  const libSig = Buffer.from(c('p256-ecdsa-sign', d1, msg).ok);
  diff('es256-lib-sign-openssl-verify', overify('sha256', msg, { key: pub, dsaEncoding: 'ieee-p1363' }, libSig), { i });
  const osP1363 = osign('sha256', msg, { key: priv, dsaEncoding: 'ieee-p1363' });
  diff('es256-openssl-sign-lib-verify', c('p256-ecdsa-verify', p1, msg, osP1363).ok === true, { i });
  diff('es256-openssl-sign-lib-verify-compressed-key', c('p256-ecdsa-verify', e1.getPublicKey(undefined, 'compressed'), msg, osP1363).ok === true, { i });
  const osDer = osign('sha256', msg, { key: priv, dsaEncoding: 'der' });
  const raw = c('p256-signature-from-der', osDer).ok;
  diff('der-openssl-to-raw', raw && c('p256-ecdsa-verify', p1, msg, raw).ok === true && hex(c('p256-signature-to-der', raw).ok) === hex(osDer), { i });
  diff('der-lib-openssl-verify', overify('sha256', msg, { key: pub, dsaEncoding: 'der' }, Buffer.from(c('p256-signature-to-der', libSig).ok)), { i });
}

// ---- Conformance with the generic repository canonical-ABI caller
{
  const abi = JSON.parse(await readFile(join(bundle, 'root/core-abi.json')));
  const generic = new CoreCaller(module, abi), L8 = list(u8);
  const R = result(L8, [...ERRORS]), RB = result(bool, [...ERRORS]);
  for (let i = 0; i < 64; i++) {
    for (const [api, [params, okKind]] of Object.entries(SIGNATURES)) {
      const args = params.map(p => p === 'u32' ? rint(0, 9000) : rnd(rint(0, 80)));
      const lean = c(api, ...args);
      const g = generic.call(api, params.map(p => p === 'u32' ? u32 : L8), args.map(a => typeof a === 'number' ? a : [...a]), okKind === 'bool' ? RB : R);
      const same = g.tag === 'err' ? lean.err === g.value : (okKind === 'bool' ? lean.ok === g.value : lean.ok && hex(lean.ok) === hex(Buffer.from(g.value)));
      record('generic-coreCaller-conformance', same, { api, i });
    }
  }
}

// ---- Seeded malformed-input fuzz: closed errors only, no trap, instance stays healthy.
{
  const fuzz = new CryptoCore(module);
  for (let i = 0; i < 5000; i++) {
    const names = Object.keys(SIGNATURES), api = names[rint(0, names.length - 1)];
    const args = SIGNATURES[api][0].map(p => p === 'u32' ? rnd(4).readUInt32BE(0) % (i % 7 ? 9000 : 0xffffffff) : rnd([0, 1, 12, 16, 31, 32, 33, 63, 64, 65, 66, 72, 73, rint(0, 300)][rint(0, 13)]));
    try {
      const r = fuzz.call(api, ...args);
      record('no-trap-fuzz', ('ok' in r) || ERRORS.includes(r.err), { api, i });
    } catch (e) { record('no-trap-fuzz', false, { api, i, trap: String(e) }); break; }
  }
  record('no-trap-fuzz-instance-healthy', hex(fuzz.call('sha256', Buffer.from('abc')).ok) === 'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad', {});
}

const totals = Object.values(evidence.sections).reduce((a, s) => ({ pass: a.pass + s.pass, fail: a.fail + s.fail }), { pass: 0, fail: 0 });
evidence.totals = totals;
evidence.accepted = totals.fail === 0;
await writeFile(out, JSON.stringify(evidence, null, 1) + '\n');
console.log(JSON.stringify({ accepted: evidence.accepted, totals, sections: Object.fromEntries(Object.entries(evidence.sections).map(([k, v]) => [k, v.pass + '/' + (v.pass + v.fail) + (Object.keys(v.notes).length ? ' ' + JSON.stringify(v.notes) : '')])) }, null, 1));
if (!evidence.accepted) { console.error(JSON.stringify(evidence.failures.slice(0, 20), null, 1)); process.exit(1); }
