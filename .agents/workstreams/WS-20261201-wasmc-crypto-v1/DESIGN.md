# wasmc-crypto 0.0.1 design decision

Question: does pure cryptographic computation need a platform Core change, or
is it an independently upgradable Wasm Lib? Evidence from the actual sources.

## Options evaluated against current source

1. **Reuse the existing TLS artifacts.** `libspec/wasmc-tls-core` and
   `wasmc-tls-client` link `rustls 0.23.44` + `rustls-rustcrypto 0.0.2-alpha`
   and therefore contain P-256, AES-GCM, HKDF, HMAC and SHA-2 internally, but
   their WIT exports only a `session` resource (`create/ingest/output/
   commit-output/write/read/close/state`) and import
   `wasmc:tls-core/entropy@0.0.1`. No primitive is reachable through WIT and
   the provider is an alpha TLS provider, not a general primitive API.
   Rejected: cannot express VAPID ES256 or RFC 8291 at all.
2. **Extend the TLS Lib WIT.** Would change an admitted Root's interface,
   couple primitive consumers to the TLS entropy import and session lifecycle,
   and force TLS re-qualification for unrelated callers. Rejected by the
   requirement to leave TLS interfaces unchanged.
3. **Independent `wasmc-crypto` value Lib (selected).** Import-free `value`
   profile, 16 byte-oriented functions, closed error enum. Uses exactly the
   RustCrypto crate versions already locked for TLS (`p256 0.13.2`,
   `ecdsa 0.16.9`, `aes-gcm 0.10.3`, `hkdf 0.12.4`, `hmac 0.12.1`,
   `sha2 0.10.9`, `zeroize 1.9.1`), adds no crate version, and needs no Host
   import, no compiler change and no Core/platform change. Versioned and
   released as its own Root.

## Interface decisions

* Raw bytes everywhere; P-256 private keys exactly 32 big-endian bytes in
  [1, n-1] (no reduction/padding); public keys SEC1 33/65 bytes, output 65-byte
  uncompressed; ECDH output is the 32-byte x-coordinate; ES256 signatures are
  64-byte raw JOSE `r||s`, with separate strict DER conversion.
* AES-GCM: 16/32-byte keys, exactly 96-bit nonces, 16-byte tags appended.
  AES-192, other nonce sizes and truncated tags are rejected, not supported.
* HKDF: full, extract and expand (RFC 8291 needs the split form).
* Aggregate input bound 4 MiB per call; HKDF L <= 8160.
* No randomness: keys, nonces and salts are caller-supplied from a Host CSPRNG;
  ECDSA uses RFC 6979 deterministic nonces. An entropy profile was not added
  because no v1 API needs it and the existing TLS entropy interface is a
  TLS-scoped Host capability.
* Extensions evaluated and deferred: ChaCha20-Poly1305 and Ed25519 are in the
  lock via rustls-rustcrypto but not required by RFC 8291/8292; deferred to
  keep v1 surface minimal.
* Key custody: not provided. Raw keys inside a trusted Guest are not
  non-exportable key references.

## Build route actually used and why

The generic public refresh (`scripts/lib-refresh-v2.mjs`) cannot run on the
current public tree: since `774c8b21` the v0.0.31 `libspec/` is a projection in
which `wasmc-json` and `wasmc-text` carry only `lib.json`/`lib.wit` (private
Lib source authority), `rust-policy.json` declares a private MCPGit upstream
module, and `libspec/Cargo.lock` predates the current crate names. The
unchanged runner rejects origin/main itself before Cargo (recorded in
`qualification/public-refresh-preflight.json`). `libspec/registry.json` and
`rust-policy.json` are also byte-pinned by the published v0.0.31 catalog, so a
standalone Lib must not edit them (doing so fails four product validators).

Therefore, following the Text 0.0.1 standalone precedent, the authored Lib
(`authoring/libspec/wasmc-crypto/`), a Lib-scoped registry/policy projection
and a Lib-scoped Cargo.lock live in the release bundle. The unchanged generic
runner and the real producer (`wasmc lib build` / `wasmc lib verify`, built
from the v0.0.31 private compiler Source `05696756`) produced the Root in a
staging copy. Every package in the Lib lock has the identical version in the
cohort lock. Two independent cold-cache builds produced byte-identical Roots.

Admission into the current catalog/registry/LibSearch index is a separate,
future whole-product decision (next product version), not part of this
standalone release.
