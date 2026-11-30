#!/usr/bin/env node
// Extract the known-answer vectors used by wasmc-crypto 0.0.1 directly from
// the official RFC Editor plain-text files, whose bytes are pinned below.
// usage: node scripts/extract-wasmc-crypto-kat-v001.mjs <rfc-dir> <out.json>
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

const PINS = {
  4231: '72178527ce93500e730bc8eb182b857e583096d652b64ece0879c52ba1df973b',
  5869: '7a40eb3835b35fc947eb12a2ed614db079d43b26e50dbc537c31fba16397089c',
  6979: '456e8f17558fdbd206f968b96fc6f1b4a71ea331ab30ad17f711ab3adaa7d701',
  8291: 'd7130962cbe0940465ca375a9fcecfaaa33afb0febd71dd58e2712502fdc0504',
  8292: '2165418a7737a041133d3bb51caf1b5eb0421a19bf1e2ce847c0d6bc9fd49b04',
};
const [dir, out] = process.argv.slice(2);
assert.ok(dir && out, 'usage: <rfc-dir> <out.json>');
const sha = b => createHash('sha256').update(b).digest('hex');
const rfc = {};
for (const [n, pin] of Object.entries(PINS)) {
  const bytes = await readFile(join(dir, 'rfc' + n + '.txt'));
  assert.equal(sha(bytes), pin, 'RFC ' + n + ' text drift');
  // Remove page footers/headers and form feeds so wrapped values join cleanly.
  rfc[n] = bytes.toString('latin1').split('\n')
    .filter(l => !/^\f/.test(l) && !/^RFC \d{4} {2,}.* {2,}\w+ \d{4}$/.test(l) && !/ \[Page \d+\]$/.test(l)).join('\n');
}
const b64u = s => Buffer.from(s.replace(/\s+/g, ''), 'base64url').toString('hex');

function fields(block, names, cont) {
  const outv = {}; let cur = null;
  for (const line of block.split('\n')) {
    // RFC 4231 Test Case 3 prints its Key line without '='; accept that form.
    const m = new RegExp('^ {3}(' + names + ')\\s*=?\\s+(.*)$').exec(line);
    if (m) { cur = m[1]; outv[cur] = [m[2]]; continue; }
    if (cur && cont.test(line)) outv[cur].push(line.trim()); else if (!line.trim()) cur = cur; else cur = null;
  }
  return outv;
}
const hexOf = parts => parts.map(p => (/^(?:0x)?([0-9a-fA-F]+)/.exec(p) || [, ''])[1]).join('').toLowerCase();

// RFC 4231 HMAC-SHA-256 test cases 1-7 (case 5 is truncated to 128 bits).
const hmac = [];
for (const part of rfc[4231].split(/\n4\.\d\.  Test Case /).slice(1, 8)) {
  const id = Number(part.split('\n')[0].trim());
  const f = fields(part, 'Key|Data|HMAC-SHA-224|HMAC-SHA-256|HMAC-SHA-384|HMAC-SHA-512', /^ {18}[0-9a-f]/);
  hmac.push({ id, key: hexOf(f.Key), data: hexOf(f.Data), tag: hexOf(f['HMAC-SHA-256']), truncated_bits: id === 5 ? 128 : null });
}
assert.equal(hmac.length, 7);

// RFC 5869 Appendix A.1-A.3 (SHA-256).
const hkdf = [];
for (const part of rfc[5869].split(/\nA\.\d\.  Test Case /).slice(1, 4)) {
  const id = Number(part.split('\n')[0].trim());
  const f = fields(part, 'Hash|IKM|salt|info|L|PRK|OKM', /^ {10}[0-9a-f]/);
  assert.equal(f.Hash[0].trim(), 'SHA-256');
  const val = v => (/^\(0 octets\)/.test(v[0].trim()) ? '' : hexOf(v));
  hkdf.push({ id, ikm: val(f.IKM), salt: val(f.salt), info: val(f.info), length: Number(f.L[0]), prk: val(f.PRK), okm: val(f.OKM) });
}
assert.equal(hkdf.length, 3);

// RFC 6979 A.2.5 P-256 key and SHA-256 deterministic signatures.
// Section titles also appear in each RFC's table of contents; use the body.
const p256Section = rfc[6979].split('A.2.5.  ECDSA, 256 Bits (Prime Field)').at(-1).split('A.2.6.')[0];
const one = (re, s = p256Section) => { const m = re.exec(s); assert.ok(m, 'missing ' + re); return m[1].toLowerCase(); };
const ecdsa = { private_key: one(/\n {3}x = ([0-9A-F]{64})/), ux: one(/\n {3}Ux = ([0-9A-F]{64})/), uy: one(/\n {3}Uy = ([0-9A-F]{64})/), signatures: [] };
for (const msg of ['sample', 'test']) {
  const at = p256Section.indexOf('With SHA-256, message = "' + msg + '":');
  assert.ok(at > 0);
  const s = p256Section.slice(at, at + 400);
  ecdsa.signatures.push({ message: msg, k: one(/\n {3}k = ([0-9A-F]{64})/, s), r: one(/\n {3}r = ([0-9A-F]{64})/, s), s: one(/\n {3}s = ([0-9A-F]{64})/, s) });
}

// RFC 8291 Section 5 message and Appendix A intermediate values.
const appendix = rfc[8291].split('Appendix A.  Intermediate Values for Encryption').at(-1);
const label = (text, start) => {
  const at = text.indexOf(start); assert.ok(at >= 0, 'missing label ' + start);
  const rest = text.slice(at + start.length).replace(/^[ \t]*\n?/, '');
  return rest.split(/\n\s*\n/)[0];
};
const webpush = {
  plaintext: b64u(label(appendix, 'Plaintext:')),
  as_public: b64u(label(appendix, '(as_public):')), as_private: b64u(label(appendix, '(as_private):')),
  ua_public: b64u(label(appendix, '(ua_public):')), ua_private: b64u(label(appendix, '(ua_private):')),
  salt: b64u(label(appendix, 'Salt:')), auth_secret: b64u(label(appendix, '(auth_secret):')),
  ecdh_secret: b64u(label(appendix, '(ecdh_secret):')), prk_key: b64u(label(appendix, '(PRK_key):')),
  key_info: b64u(label(appendix, '(key_info):')), ikm: b64u(label(appendix, '(IKM):')),
  prk: b64u(label(appendix, 'PRK for content encryption (PRK):')), cek_info: b64u(label(appendix, '(cek_info):')),
  cek: b64u(label(appendix, '(CEK):')), nonce_info: b64u(label(appendix, '(nonce_info):')), nonce: b64u(label(appendix, '(NONCE):')),
  header: b64u(label(appendix, '86-octet header of:')),
  padded_plaintext: b64u(label(appendix, 'appended to produce:')),
  ciphertext: b64u(label(appendix, 'ciphertext\n   of:')),
  record_size: 4096,
  body: b64u(label(rfc[8291].split('5.  Push Message Encryption Example').at(-1), 'Content-Encoding: aes128gcm\n')),
};
assert.equal(Buffer.from(webpush.plaintext, 'hex').toString(), 'When I grow up, I want to be a watermelon');
assert.equal(webpush.body.length / 2, 144, 'RFC 8291 body is 86-byte header plus 58-byte record');

// RFC 8292 Section 2.4 example JWT and k public key.
const ex = rfc[8292].slice(rfc[8292].indexOf('Authorization: vapid'));
const jwt = /t=([\s\S]*?),\n/.exec(ex)[1].replace(/\s+/g, '');
const k = /k=([\s\S]*?)\n {3}\{/.exec(ex)[1].replace(/\s+/g, '');
const vapid = { jwt, public_key: Buffer.from(k, 'base64url').toString('hex') };
assert.equal(jwt.split('.').length, 3);

const fips = {
  source: 'FIPS 180-4 example message "abc"; independently confirmed against OpenSSL by the maintainer qualification',
  message_hex: '616263',
  sha256: 'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad',
  sha384: 'cb00753f45a35e8bb5a03d699ac65007272c32ab0eded1631a8b605a43ff5bed8086072ba1e7cc2358baeca134c825a7',
  sha512: 'ddaf35a193617abacc417349ae20413112e6fa4e89a97ea20a9eeee64b55d39a2192992a274fc1a836ba3c23a3feebbd454d4423643ce80e2a9ac94fa54ca49f',
};
const kat = { schema: 'wasmc-crypto.kat/v1', sources: Object.fromEntries(Object.entries(PINS).map(([n, p]) =>
  ['rfc' + n, { url: 'https://www.rfc-editor.org/rfc/rfc' + n + '.txt', sha256: p }])), fips180: fips,
  rfc4231_hmac_sha256: hmac, rfc5869_hkdf_sha256: hkdf, rfc6979_p256_sha256: ecdsa, rfc8291: webpush, rfc8292: vapid };
await writeFile(out, JSON.stringify(kat, null, 2) + '\n');
console.log(JSON.stringify({ hmac: hmac.length, hkdf: hkdf.length, ecdsa: ecdsa.signatures.length, webpush_body_bytes: webpush.body.length / 2, jwt_bytes: jwt.length }));
