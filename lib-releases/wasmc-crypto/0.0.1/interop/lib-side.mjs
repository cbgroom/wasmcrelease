#!/usr/bin/env node
// Lib side of the pyca/cryptography interoperability check. Only synthetic
// keys derived from a fixed public seed are used; nothing here is a secret.
//   node interop/lib-side.mjs emit <lib.json>
//   node interop/lib-side.mjs check <lib.json> <pyca.json> <result.json>
import { readFile, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { CryptoCore } from '../crypto-core.mjs';

const here = new URL('../', import.meta.url);
const core = await CryptoCore.fromBytes(await readFile(new URL('root/artifact.wasm', here)));
const c = (n, ...a) => { const r = core.call(n, ...a); if (r.err) throw new Error(n + ': ' + r.err); return r.ok; };
const te = new TextEncoder(), hex = u => Buffer.from(u).toString('hex'), unhex = h => Uint8Array.from(Buffer.from(h, 'hex'));
const cat = (...p) => Uint8Array.from(Buffer.concat(p.map(x => Buffer.from(x))));
const N = BigInt('0xffffffff00000000ffffffffffffffffbce6faada7179e84f3b9cac2fc632551');
const seeded = (label, n) => Uint8Array.from(createHash('sha512').update('wasmc-crypto-interop:' + label).digest().subarray(0, n));
const scalar = label => { for (let i = 0; ; i++) { const s = seeded(label + ':' + i, 32), v = BigInt('0x' + hex(s)); if (v > 0n && v < N) return s; } };
const b64u = u => Buffer.from(u).toString('base64url');

function webpushEncrypt(asPrivate, uaPublic, auth, salt, plaintext) {
  const asPublic = c('p256-public-key', asPrivate), ecdh = c('p256-ecdh', asPrivate, uaPublic);
  const ikm = c('hkdf-sha256-expand', c('hkdf-sha256-extract', auth, ecdh), cat(te.encode('WebPush: info\0'), uaPublic, asPublic), 32);
  const prk = c('hkdf-sha256-extract', salt, ikm);
  const cek = c('hkdf-sha256-expand', prk, te.encode('Content-Encoding: aes128gcm\0'), 16);
  const nonce = c('hkdf-sha256-expand', prk, te.encode('Content-Encoding: nonce\0'), 12);
  return cat(salt, [0, 0, 0x10, 0], [65], asPublic, c('aes-gcm-encrypt', cek, nonce, new Uint8Array(), cat(plaintext, [2])));
}
function webpushDecrypt(uaPrivate, auth, body) {
  const salt = body.slice(0, 16), asPublic = body.slice(21, 21 + body[20]), ct = body.slice(21 + body[20]);
  const uaPublic = c('p256-public-key', uaPrivate), ecdh = c('p256-ecdh', uaPrivate, asPublic);
  const ikm = c('hkdf-sha256-expand', c('hkdf-sha256-extract', auth, ecdh), cat(te.encode('WebPush: info\0'), uaPublic, asPublic), 32);
  const prk = c('hkdf-sha256-extract', salt, ikm);
  return core.call('aes-gcm-decrypt', c('hkdf-sha256-expand', prk, te.encode('Content-Encoding: aes128gcm\0'), 16),
    c('hkdf-sha256-expand', prk, te.encode('Content-Encoding: nonce\0'), 12), new Uint8Array(), ct);
}

const [mode, ...paths] = process.argv.slice(2);
if (mode === 'emit') {
  const webpush = [], jwts = [], uaKeys = [];
  for (let i = 0; i < 32; i++) {
    const asPrivate = scalar('as' + i), uaPrivate = scalar('ua' + i), auth = seeded('auth' + i, 16), salt = seeded('salt' + i, 16);
    const plaintext = seeded('pt' + i, 64).subarray(0, i * 2), uaPublic = c('p256-public-key', uaPrivate);
    webpush.push({ ua_private: hex(uaPrivate), ua_public: hex(uaPublic), auth_secret: hex(auth), plaintext: hex(plaintext), body: hex(webpushEncrypt(asPrivate, uaPublic, auth, salt, plaintext)) });
    const header = b64u(te.encode(JSON.stringify({ typ: 'JWT', alg: 'ES256' })));
    const claims = b64u(te.encode(JSON.stringify({ aud: 'https://push.example.net', exp: 1700000000 + i, sub: 'mailto:interop@example.invalid' })));
    const vapidKey = scalar('vapid' + i), signed = header + '.' + claims;
    jwts.push({ jwt: signed + '.' + b64u(c('p256-ecdsa-sign', vapidKey, te.encode(signed))), public_key: hex(c('p256-public-key', vapidKey)) });
    const recv = scalar('recv' + i), recvAuth = seeded('recvauth' + i, 16);
    uaKeys.push({ ua_private: hex(recv), ua_public: hex(c('p256-public-key', recv)), auth_secret: hex(recvAuth) });
  }
  await writeFile(paths[0], JSON.stringify({ schema: 'wasmc-crypto.interop-lib/v1', artifact_sha256: JSON.parse(await readFile(new URL('root/lib.json', here))).artifact.sha256, webpush, jwts, ua_keys: uaKeys }, null, 1));
  console.log(JSON.stringify({ emitted: { webpush: webpush.length, jwts: jwts.length, ua_keys: uaKeys.length } }));
} else if (mode === 'check') {
  const lib = JSON.parse(await readFile(paths[0])).ua_keys, p = JSON.parse(await readFile(paths[1]));
  const res = { pyca_webpush_decrypted_by_lib: 0, pyca_webpush_tamper_rejected_by_lib: 0, pyca_jwt_verified_by_lib: 0, pyca_jwt_tamper_rejected_by_lib: 0, failures: [] };
  p.webpush.forEach((m, i) => {
    const k = lib[i], body = unhex(m.body), r = webpushDecrypt(unhex(k.ua_private), unhex(k.auth_secret), body);
    if (r.ok && hex(r.ok) === m.plaintext + '02') res.pyca_webpush_decrypted_by_lib++; else res.failures.push({ webpush: i, got: r.err ?? 'mismatch' });
    body[body.length - 1] ^= 1;
    if (webpushDecrypt(unhex(k.ua_private), unhex(k.auth_secret), body).err === 'authentication-failed') res.pyca_webpush_tamper_rejected_by_lib++; else res.failures.push({ tamper: i });
  });
  for (const [i, j] of p.jwts.entries()) {
    const [h, cl, s] = j.jwt.split('.'), pub = unhex(j.public_key), sig = Buffer.from(s, 'base64url');
    if (core.call('p256-ecdsa-verify', pub, te.encode(h + '.' + cl), sig).ok === true) res.pyca_jwt_verified_by_lib++; else res.failures.push({ jwt: i });
    if (core.call('p256-ecdsa-verify', pub, te.encode(h + '.' + cl + 'x'), sig).ok === false) res.pyca_jwt_tamper_rejected_by_lib++; else res.failures.push({ jwt_tamper: i });
  }
  res.accepted = res.failures.length === 0;
  await writeFile(paths[2], JSON.stringify(res, null, 1));
  console.log(JSON.stringify(res));
  if (!res.accepted) process.exit(1);
} else { console.error('usage: emit <lib.json> | check <lib.json> <pyca.json> <result.json>'); process.exit(2); }
