# wasmc-crypto 0.0.1 API contract

WIT package `wasmc:crypto@0.0.1`, interface `primitives`, world `crypto`.
`root/lib.wit` is the semantic authority; this page states the byte contract.
Every function returns `result<_, crypto-error>`; malformed input never traps.

| API | Inputs (raw bytes) | Output |
| --- | --- | --- |
| `sha256` / `sha384` / `sha512` | message | 32 / 48 / 64-byte digest |
| `hmac-sha256` | key (any length), message | 32-byte tag |
| `hmac-sha256-verify` | key, message, tag (exactly 32 bytes) | `bool`, constant-time compare |
| `hkdf-sha256` | salt (may be empty = 32 zero bytes), ikm, info, `length` 1..=8160 | OKM |
| `hkdf-sha256-extract` | salt, ikm | 32-byte PRK |
| `hkdf-sha256-expand` | prk (>= 32 bytes), info, `length` 1..=8160 | OKM |
| `aes-gcm-encrypt` | key (16 = AES-128, 32 = AES-256), nonce (exactly 12), aad, plaintext | ciphertext followed by 16-byte tag |
| `aes-gcm-decrypt` | key, nonce, aad, ciphertext followed by 16-byte tag | plaintext; no output on any mismatch |
| `p256-public-key` | private scalar: exactly 32 big-endian bytes in [1, n-1] | 65-byte uncompressed SEC1 point (`04 x y`) |
| `p256-ecdh` | private scalar, peer SEC1 point (33 compressed or 65 uncompressed) | 32-byte shared x-coordinate |
| `p256-ecdsa-sign` | private scalar, message | 64-byte raw `r s` (JOSE ES256); SHA-256 and RFC 6979 deterministic nonce |
| `p256-ecdsa-verify` | SEC1 public point, message, 64-byte raw `r s` | `bool` |
| `p256-signature-to-der` | 64-byte raw `r s` | ASN.1 DER `SEQUENCE { r, s }` |
| `p256-signature-from-der` | strict DER, at most 72 bytes | 64-byte raw `r s` |

Error codes (closed enum): `input-too-large` (all buffers of one call total
more than 4 MiB), `invalid-length` (HKDF length, short sealed input, truncated
HMAC tag), `invalid-key` (AES key not 16/32 bytes, PRK shorter than 32),
`invalid-nonce` (not 96 bits), `invalid-private-key` (not 32 bytes or not in
[1, n-1]; no reduction or padding), `invalid-public-key` (wrong length/prefix,
identity, or not on the curve), `invalid-signature` (wrong length, r or s zero
or >= n, malformed DER), `authentication-failed` (AEAD tag, AAD, key, nonce or
ciphertext mismatch).

`p256-ecdsa-verify` returns `ok(false)` for a well-formed signature that does
not match; it accepts both low-S and high-S signatures, as JOSE ES256 does.

## Caller obligations

* **Randomness is explicit.** The Lib imports nothing: no entropy, clock, file,
  network or key store. Fresh private keys, AES-GCM nonces, HKDF salts and Web
  Push salts/ephemeral keys must come from the Host's CSPRNG (for example
  WebCrypto `getRandomValues`, `getrandom`, or an explicitly imported Host
  entropy capability) and be passed in. Use rejection sampling for private
  scalars: retry until `p256-public-key` succeeds.
* **Never reuse an AES-GCM nonce under one key.** Reuse destroys both
  confidentiality and integrity. Use a random 96-bit nonce per message (bounded
  message count per key) or a counter that can never repeat. The Lib cannot
  detect reuse. RFC 8291 derives a fresh key and nonce from a random salt per
  message, which satisfies this when the salt is random.
* **ECDSA nonces need no randomness**: signing is deterministic per RFC 6979.
* **Key custody is out of scope.** Private keys are ordinary byte inputs to a
  trusted Guest; they are not non-exportable key references. The Lib wipes its
  own copies of key, IKM/PRK and plaintext input buffers and RustCrypto key
  types zeroize on drop, but the Host's copies, HMAC/HKDF/AES internal state
  and output buffers are not managed by this Lib. Do not load real user keys,
  subscriptions or VAPID private keys into untrusted Guests; key storage, ACL
  and rotation belong to a separate custody service.

## Web Push (RFC 8291) and VAPID (RFC 8292) with only these primitives

```
ecdh    = p256-ecdh(as_private, ua_public)
prk_key = hkdf-sha256-extract(auth_secret, ecdh)
ikm     = hkdf-sha256-expand(prk_key, "WebPush: info\0" || ua_public || as_public, 32)
prk     = hkdf-sha256-extract(salt, ikm)
cek     = hkdf-sha256-expand(prk, "Content-Encoding: aes128gcm\0", 16)
nonce   = hkdf-sha256-expand(prk, "Content-Encoding: nonce\0", 12)
record  = aes-gcm-encrypt(cek, nonce, "", plaintext || 0x02)
body    = salt || uint32be(4096) || 0x41 || as_public || record

vapid   = b64url(header) "." b64url(claims)
jwt     = vapid "." b64url(p256-ecdsa-sign(vapid_private, vapid))   // 64-byte raw r||s
```

`verify.mjs` recomputes the RFC 8291 Section 5 example byte-for-byte and
verifies the RFC 8292 example JWT; `interop/` repeats this against
pyca/cryptography in both directions. No push service is contacted.

## Not provided

No key generation, random source, key storage, streaming/incremental hashing,
AES-192, non-96-bit GCM nonces, truncated GCM/HMAC tags, ChaCha20-Poly1305,
Ed25519/X25519, RSA, P-384/P-521, PEM/PKCS#8/JWK parsing, or a Web Push HTTP
client. Those are deliberate v1 omissions, not hidden support.
