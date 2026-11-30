#!/usr/bin/env node
// Consumer verifier for the standalone wasmc-crypto 0.0.1 bundle.
// Node:  node verify.mjs [--perf]
// Deno:  deno run --allow-read=. verify.mjs [--perf]
// Bun:   bun run verify.mjs [--perf]
// Checks SHA256SUMS, the Root manifest identity, imports=[] and then runs
// RFC/FIPS known answers, the complete RFC 8291 example, the RFC 8292 VAPID
// example, malformed-input rejection and persistent-instance stability on the
// Core artifact. All data is synthetic or published test vectors.
import { readFile } from 'node:fs/promises';
import { CryptoCore, ERRORS } from './crypto-core.mjs';

const here = new URL('./', import.meta.url);
const read = path => readFile(new URL(path, here));
const te = new TextEncoder();
const hex = u => Array.from(u, b => b.toString(16).padStart(2, '0')).join('');
const unhex = h => Uint8Array.from(h.match(/../g) ?? [], x => parseInt(x, 16));
const cat = (...parts) => { const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0)); let o = 0; for (const p of parts) { out.set(p, o); o += p.length; } return out; };
const b64u = s => { const t = s.replace(/-/g, '+').replace(/_/g, '/'); const bin = atob(t + '='.repeat((4 - t.length % 4) % 4)); return Uint8Array.from(bin, c => c.charCodeAt(0)); };
const sha256 = async bytes => hex(new Uint8Array(await crypto.subtle.digest('SHA-256', bytes)));
const perf = (globalThis.Deno?.args ?? globalThis.process?.argv ?? []).includes('--perf');
const runtime = globalThis.Deno ? 'deno ' + Deno.version.deno : globalThis.Bun ? 'bun ' + Bun.version : 'node ' + process.version;

const results = [];
let failed = 0;
async function check(name, fn) {
  try { await fn(); results.push({ name, pass: true }); }
  catch (e) { failed++; results.push({ name, pass: false, error: String(e?.message ?? e) }); }
}
function assert(cond, msg) { if (!cond) throw new Error(msg); }
const okBytes = (r, expect, what) => { assert(r.ok instanceof Uint8Array, what + ': expected ok, got ' + JSON.stringify(r.err)); if (expect !== undefined) assert(hex(r.ok) === expect, what + ': ' + hex(r.ok) + ' != ' + expect); return r.ok; };
const okBool = (r, expect, what) => { assert(r.ok === expect, what + ': expected ok(' + expect + '), got ' + JSON.stringify(r)); };
const isErr = (r, code, what) => { assert(r.err === code, what + ': expected ' + code + ', got ' + (r.err ?? 'ok')); };

// 1. Bundle integrity: every listed file matches SHA256SUMS.
const sums = (await read('SHA256SUMS')).toString().trim().split('\n').map(l => { const m = /^([0-9a-f]{64})  (.+)$/.exec(l); if (!m) throw new Error('bad SHA256SUMS line'); return [m[2], m[1]]; });
await check('bundle-sha256sums', async () => {
  assert(sums.length > 20, 'SHA256SUMS too small');
  for (const [path, expected] of sums) assert(await sha256(await read(path)) === expected, 'digest mismatch ' + path);
});
const manifest = JSON.parse(await read('root/lib.json'));
const artifact = await read('root/artifact.wasm');
await check('root-manifest-identity', async () => {
  assert(manifest.id === 'wasmc-crypto' && manifest.version === '0.0.1', 'identity');
  assert(manifest.artifact.sha256 === await sha256(artifact) && manifest.artifact.bytes === artifact.length, 'artifact pin');
  const component = await read('root/component.wasm');
  assert(manifest.component.sha256 === await sha256(component), 'component pin');
  assert(manifest.license.identifier === 'WAsmC Research-Only Non-Commercial License 1.0', 'license');
});

const t0 = performance.now();
const module = await WebAssembly.compile(artifact);
const t1 = performance.now();
const core = new CryptoCore(module); // rejects any import
const t2 = performance.now();
const kat = JSON.parse(await read('tests/kat.json'));
const c = (name, ...a) => core.call(name, ...a);

await check('imports-empty', async () => assert(WebAssembly.Module.imports(module).length === 0, 'imports'));

// 2. FIPS 180-4 SHA-2 examples.
await check('fips180-sha2-abc', async () => {
  const m = unhex(kat.fips180.message_hex);
  okBytes(c('sha256', m), kat.fips180.sha256, 'sha256');
  okBytes(c('sha384', m), kat.fips180.sha384, 'sha384');
  okBytes(c('sha512', m), kat.fips180.sha512, 'sha512');
  okBytes(c('sha256', new Uint8Array()), 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855', 'sha256 empty');
});
// 3. RFC 4231 HMAC-SHA-256.
await check('rfc4231-hmac-sha256', async () => {
  for (const t of kat.rfc4231_hmac_sha256) {
    const tag = okBytes(c('hmac-sha256', unhex(t.key), unhex(t.data)), undefined, 'tc' + t.id);
    assert(hex(tag).startsWith(t.tag), 'tc' + t.id + ' tag');
    if (!t.truncated_bits) {
      okBool(c('hmac-sha256-verify', unhex(t.key), unhex(t.data), unhex(t.tag)), true, 'tc' + t.id + ' verify');
      const bad = unhex(t.tag); bad[31] ^= 1;
      okBool(c('hmac-sha256-verify', unhex(t.key), unhex(t.data), bad), false, 'tc' + t.id + ' tampered');
    } else isErr(c('hmac-sha256-verify', unhex(t.key), unhex(t.data), unhex(t.tag)), 'invalid-length', 'truncated tag');
  }
});
// 4. RFC 5869 HKDF-SHA-256.
await check('rfc5869-hkdf-sha256', async () => {
  for (const t of kat.rfc5869_hkdf_sha256) {
    okBytes(c('hkdf-sha256', unhex(t.salt), unhex(t.ikm), unhex(t.info), t.length), t.okm, 'okm' + t.id);
    okBytes(c('hkdf-sha256-extract', unhex(t.salt), unhex(t.ikm)), t.prk, 'prk' + t.id);
    okBytes(c('hkdf-sha256-expand', unhex(t.prk), unhex(t.info), t.length), t.okm, 'expand' + t.id);
  }
});
// 5. RFC 6979 A.2.5 deterministic ECDSA P-256/SHA-256.
await check('rfc6979-p256-ecdsa', async () => {
  const e = kat.rfc6979_p256_sha256, d = unhex(e.private_key), pub = '04' + e.ux + e.uy;
  okBytes(c('p256-public-key', d), pub, 'public key');
  for (const s of e.signatures) {
    const sig = okBytes(c('p256-ecdsa-sign', d, te.encode(s.message)), s.r + s.s, s.message);
    okBool(c('p256-ecdsa-verify', unhex(pub), te.encode(s.message), sig), true, 'verify ' + s.message);
    okBool(c('p256-ecdsa-verify', unhex(pub), te.encode(s.message + '!'), sig), false, 'wrong message');
    const der = okBytes(c('p256-signature-to-der', sig), undefined, 'der');
    assert(der[0] === 0x30, 'DER sequence');
    okBytes(c('p256-signature-from-der', der), hex(sig), 'der roundtrip');
  }
});
// 6. RFC 8291 Section 5 / Appendix A, recomputed byte-for-byte with Lib primitives only.
const w = kat.rfc8291;
const webpushEncrypt = (asPrivate, uaPublic, authSecret, salt, plaintext) => {
  const asPublic = okBytes(c('p256-public-key', asPrivate));
  const ecdh = okBytes(c('p256-ecdh', asPrivate, uaPublic));
  const prkKey = okBytes(c('hkdf-sha256-extract', authSecret, ecdh));
  const keyInfo = cat(te.encode('WebPush: info\0'), uaPublic, asPublic);
  const ikm = okBytes(c('hkdf-sha256-expand', prkKey, keyInfo, 32));
  const prk = okBytes(c('hkdf-sha256-extract', salt, ikm));
  const cek = okBytes(c('hkdf-sha256-expand', prk, te.encode('Content-Encoding: aes128gcm\0'), 16));
  const nonce = okBytes(c('hkdf-sha256-expand', prk, te.encode('Content-Encoding: nonce\0'), 12));
  const ct = okBytes(c('aes-gcm-encrypt', cek, nonce, new Uint8Array(), cat(plaintext, Uint8Array.of(2))));
  const header = cat(salt, Uint8Array.of(0, 0, 0x10, 0), Uint8Array.of(65), asPublic);
  return { asPublic, ecdh, prkKey, keyInfo, ikm, prk, cek, nonce, ct, header, body: cat(header, ct) };
};
const webpushDecrypt = (uaPrivate, authSecret, body) => {
  const salt = body.slice(0, 16), idlen = body[20], asPublic = body.slice(21, 21 + idlen), ct = body.slice(21 + idlen);
  const uaPublic = okBytes(c('p256-public-key', uaPrivate));
  const ecdh = okBytes(c('p256-ecdh', uaPrivate, asPublic));
  const prkKey = okBytes(c('hkdf-sha256-extract', authSecret, ecdh));
  const ikm = okBytes(c('hkdf-sha256-expand', prkKey, cat(te.encode('WebPush: info\0'), uaPublic, asPublic), 32));
  const prk = okBytes(c('hkdf-sha256-extract', salt, ikm));
  const cek = okBytes(c('hkdf-sha256-expand', prk, te.encode('Content-Encoding: aes128gcm\0'), 16));
  const nonce = okBytes(c('hkdf-sha256-expand', prk, te.encode('Content-Encoding: nonce\0'), 12));
  return c('aes-gcm-decrypt', cek, nonce, new Uint8Array(), ct);
};
await check('rfc8291-section5-byte-exact', async () => {
  const r = webpushEncrypt(unhex(w.as_private), unhex(w.ua_public), unhex(w.auth_secret), unhex(w.salt), unhex(w.plaintext));
  const pairs = [['as_public', r.asPublic], ['ecdh_secret', r.ecdh], ['prk_key', r.prkKey], ['key_info', r.keyInfo], ['ikm', r.ikm],
    ['prk', r.prk], ['cek', r.cek], ['nonce', r.nonce], ['ciphertext', r.ct], ['header', r.header], ['body', r.body]];
  for (const [k, v] of pairs) assert(hex(v) === w[k], 'RFC 8291 ' + k + ' mismatch');
  okBytes(c('p256-ecdh', unhex(w.ua_private), unhex(w.as_public)), w.ecdh_secret, 'receiver ecdh');
  okBytes(webpushDecrypt(unhex(w.ua_private), unhex(w.auth_secret), unhex(w.body)), w.padded_plaintext, 'receiver decrypt');
});
await check('rfc8291-tamper-rejection', async () => {
  const body = unhex(w.body);
  for (const at of [86, 100, 127, 128, 143]) { const b = body.slice(); b[at] ^= 0x80; isErr(webpushDecrypt(unhex(w.ua_private), unhex(w.auth_secret), b), 'authentication-failed', 'flip ' + at); }
  const wrongAuth = unhex(w.auth_secret); wrongAuth[0] ^= 1;
  isErr(webpushDecrypt(unhex(w.ua_private), wrongAuth, body), 'authentication-failed', 'wrong auth secret');
  const salt = body.slice(); salt[0] ^= 1;
  isErr(webpushDecrypt(unhex(w.ua_private), unhex(w.auth_secret), salt), 'authentication-failed', 'wrong salt');
  isErr(c('aes-gcm-decrypt', unhex(w.cek), unhex(w.nonce), Uint8Array.of(1), unhex(w.ciphertext)), 'authentication-failed', 'unexpected AAD');
  isErr(c('aes-gcm-decrypt', unhex(w.cek), unhex(w.nonce), new Uint8Array(), unhex(w.ciphertext).slice(0, 57)), 'authentication-failed', 'truncated tag');
});
// 7. RFC 8292 VAPID example JWT (ES256, JOSE raw r||s).
await check('rfc8292-vapid-example', async () => {
  const [h, p, s] = kat.rfc8292.jwt.split('.');
  const pub = unhex(kat.rfc8292.public_key), input = te.encode(h + '.' + p), sig = b64u(s);
  assert(sig.length === 64, 'JOSE signature length');
  assert(JSON.parse(new TextDecoder().decode(b64u(h))).alg === 'ES256', 'alg');
  okBool(c('p256-ecdsa-verify', pub, input, sig), true, 'RFC 8292 example JWT');
  const forged = te.encode(h + '.' + p.slice(0, -2) + 'AA');
  okBool(c('p256-ecdsa-verify', pub, forged, sig), false, 'tampered claims');
  isErr(c('p256-ecdsa-verify', pub, input, sig.slice(0, 63)), 'invalid-signature', 'short signature');
});
await check('vapid-sign-synthetic', async () => {
  const d = unhex(kat.rfc6979_p256_sha256.private_key);
  const header = btoa(JSON.stringify({ typ: 'JWT', alg: 'ES256' })).replace(/=+$/, '').replace(/\+/g, '-').replace(/\//g, '_');
  const claims = btoa(JSON.stringify({ aud: 'https://push.example.net', exp: 1453523768, sub: 'mailto:push@example.com' })).replace(/=+$/, '').replace(/\+/g, '-').replace(/\//g, '_');
  const input = te.encode(header + '.' + claims);
  const sig = okBytes(c('p256-ecdsa-sign', d, input));
  assert(sig.length === 64, 'raw signature');
  okBytes(c('p256-ecdsa-sign', d, input), hex(sig), 'deterministic RFC 6979');
  okBool(c('p256-ecdsa-verify', okBytes(c('p256-public-key', d)), input, sig), true, 'self verify');
});
// 8. Malformed and boundary inputs return closed error codes, never trap.
const N = 'ffffffff00000000ffffffffffffffffbce6faada7179e84f3b9cac2fc632551';
await check('boundary-rejections', async () => {
  const k16 = new Uint8Array(16), n12 = new Uint8Array(12), z = new Uint8Array();
  for (const n of [0, 15, 17, 24, 33]) isErr(c('aes-gcm-encrypt', new Uint8Array(n), n12, z, z), 'invalid-key', 'key ' + n);
  for (const n of [0, 8, 11, 13, 16]) isErr(c('aes-gcm-encrypt', k16, new Uint8Array(n), z, z), 'invalid-nonce', 'nonce ' + n);
  isErr(c('aes-gcm-decrypt', k16, n12, z, new Uint8Array(15)), 'invalid-length', 'sealed < tag');
  isErr(c('aes-gcm-decrypt', k16, n12, z, new Uint8Array(16)), 'authentication-failed', 'zero tag');
  const bigN = BigInt('0x' + N), be = v => unhex(v.toString(16).padStart(64, '0'));
  for (const [label, key] of [['zero', new Uint8Array(32)], ['n', be(bigN)], ['n+1', be(bigN + 1n)], ['all-ff', new Uint8Array(32).fill(255)], ['31B', new Uint8Array(31).fill(1)], ['33B', new Uint8Array(33).fill(1)]])
    isErr(c('p256-public-key', key), 'invalid-private-key', 'private ' + label);
  const d = unhex(kat.rfc6979_p256_sha256.private_key), pub = unhex('04' + kat.rfc6979_p256_sha256.ux + kat.rfc6979_p256_sha256.uy);
  okBytes(c('p256-public-key', be(bigN - 1n)), undefined, 'n-1 is valid');
  const offCurve = pub.slice(); offCurve[64] ^= 1; const badPrefix = pub.slice(); badPrefix[0] = 5;
  const compressedBad = cat(Uint8Array.of(2), new Uint8Array(32).fill(255));
  for (const [label, p] of [['empty', z], ['identity', Uint8Array.of(0)], ['64B', pub.slice(1)], ['66B', cat(pub, Uint8Array.of(0))], ['off-curve', offCurve], ['prefix05', badPrefix], ['compressed-x>=p', compressedBad]]) {
    isErr(c('p256-ecdh', d, p), 'invalid-public-key', 'ecdh ' + label);
    isErr(c('p256-ecdsa-verify', p, z, new Uint8Array(64)), 'invalid-public-key', 'verify ' + label);
  }
  const one = be(1n);
  for (const [label, s] of [['63B', new Uint8Array(63)], ['65B', new Uint8Array(65)], ['r=0', cat(new Uint8Array(32), one)], ['s=0', cat(one, new Uint8Array(32))], ['r=n', cat(be(bigN), one)]]) {
    if (s.length === 64) isErr(c('p256-ecdsa-verify', pub, z, s), 'invalid-signature', 'sig ' + label); else isErr(c('p256-ecdsa-verify', pub, z, s), 'invalid-signature', 'sig ' + label);
    isErr(c('p256-signature-to-der', s), 'invalid-signature', 'to-der ' + label);
  }
  for (const der of [z, Uint8Array.of(0x30), Uint8Array.of(0x30, 0x02, 0x02, 0x00), new Uint8Array(73).fill(0x30), unhex('3006020100020101')]) isErr(c('p256-signature-from-der', der), 'invalid-signature', 'der ' + hex(der).slice(0, 12));
  for (const len of [0, 8161, 0xffffffff]) { isErr(c('hkdf-sha256', z, z, z, len), 'invalid-length', 'hkdf L ' + len); isErr(c('hkdf-sha256-expand', new Uint8Array(32), z, len), 'invalid-length', 'expand L ' + len); }
  okBytes(c('hkdf-sha256', z, z, z, 8160), undefined, 'hkdf L max');
  isErr(c('hkdf-sha256-expand', new Uint8Array(31), z, 32), 'invalid-key', 'short PRK');
  isErr(c('hmac-sha256-verify', z, z, new Uint8Array(31)), 'invalid-length', 'short tag');
  const max = new Uint8Array(4 << 20);
  okBytes(c('sha256', max), undefined, 'exactly 4 MiB');
  isErr(c('sha256', new Uint8Array((4 << 20) + 1)), 'input-too-large', '4 MiB + 1');
  isErr(c('hmac-sha256', new Uint8Array(1 << 21), new Uint8Array((1 << 21) + 1)), 'input-too-large', 'aggregate bound');
  for (const code of ERRORS) assert(typeof code === 'string');
});
// 9. Persistent instance: repeated mixed calls do not grow memory after warmup.
await check('persistent-instance-stability', async () => {
  const d = unhex(kat.rfc6979_p256_sha256.private_key), msg = new Uint8Array(4096).fill(7);
  const cycle = () => {
    webpushEncrypt(unhex(w.as_private), unhex(w.ua_public), unhex(w.auth_secret), unhex(w.salt), msg);
    okBytes(c('p256-ecdsa-sign', d, msg));
    isErr(c('p256-ecdh', d, Uint8Array.of(0)), 'invalid-public-key', 'error path');
    isErr(c('aes-gcm-decrypt', new Uint8Array(16), new Uint8Array(12), new Uint8Array(), new Uint8Array(32)), 'authentication-failed', 'error path');
  };
  for (let i = 0; i < 32; i++) cycle();
  const before = core.memoryBytes();
  for (let i = 0; i < 256; i++) cycle();
  assert(core.memoryBytes() === before, 'memory grew after warmup: ' + before + ' -> ' + core.memoryBytes());
});

const timing = { compile_ms: +(t1 - t0).toFixed(3), instantiate_ms: +(t2 - t1).toFixed(3) };
if (perf && failed === 0) {
  const bench = (name, n, fn) => { for (let i = 0; i < Math.min(50, n); i++) fn(); const s = performance.now(); for (let i = 0; i < n; i++) fn(); const ms = (performance.now() - s) / n; timing[name] = { us_per_op: +(ms * 1000).toFixed(2), ops_per_s: Math.round(1000 / ms) }; };
  const d = unhex(kat.rfc6979_p256_sha256.private_key), pub = unhex('04' + kat.rfc6979_p256_sha256.ux + kat.rfc6979_p256_sha256.uy);
  const k1 = new Uint8Array(1024), k64 = new Uint8Array(65536), rec = new Uint8Array(3993), key = new Uint8Array(16), nonce = new Uint8Array(12), z = new Uint8Array();
  const jwt = te.encode(kat.rfc8292.jwt.split('.').slice(0, 2).join('.')), jsig = b64u(kat.rfc8292.jwt.split('.')[2]);
  bench('sha256_1KiB', 2000, () => c('sha256', k1));
  bench('sha256_64KiB', 200, () => c('sha256', k64));
  bench('hmac_sha256_1KiB', 2000, () => c('hmac-sha256', key, k1));
  bench('hkdf_sha256_32B', 2000, () => c('hkdf-sha256', key, key, key, 32));
  bench('aes128gcm_encrypt_3993B', 1000, () => c('aes-gcm-encrypt', key, nonce, z, rec));
  bench('p256_ecdh', 200, () => c('p256-ecdh', d, pub));
  bench('es256_sign_vapid', 200, () => c('p256-ecdsa-sign', d, jwt));
  bench('es256_verify_vapid', 200, () => c('p256-ecdsa-verify', unhex(kat.rfc8292.public_key), jwt, jsig));
  bench('webpush_rfc8291_encrypt_3993B', 100, () => webpushEncrypt(unhex(w.as_private), unhex(w.ua_public), unhex(w.auth_secret), unhex(w.salt), rec));
}
const summary = { schema: 'wasmc-crypto.verify/v1', runtime, artifact_sha256: manifest.artifact.sha256, imports: WebAssembly.Module.imports(module).length,
  checks: results.length, passed: results.length - failed, failed, results, timing };
console.log(JSON.stringify(summary, null, 1));
if (failed) { if (globalThis.Deno) Deno.exit(1); else process.exit(1); }
