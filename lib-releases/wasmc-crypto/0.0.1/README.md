# wasmc-crypto 0.0.1 — import-free RustCrypto primitives

A standalone, independently versioned WAsmC Lib. Pure cryptographic
computation lives here as replaceable Wasm, not in any Host or platform Core:
upgrading it means selecting a new Root, with no Host, compiler or Core change.

* **APIs (16):** SHA-256/384/512, HMAC-SHA256 (+ constant-time verify),
  HKDF-SHA256 (full, extract, expand), AES-128/256-GCM encrypt/decrypt,
  P-256 public-key derivation, ECDH, ECDSA ES256 sign/verify (raw JOSE `r||s`),
  raw↔DER signature conversion. Byte contract: [API.md](API.md); WIT:
  [root/lib.wit](root/lib.wit).
* **Implementation:** thin wrappers over RustCrypto `sha2 0.10.9`,
  `hmac 0.12.1`, `hkdf 0.12.4`, `aes-gcm 0.10.3`, `p256 0.13.2`,
  `ecdsa 0.16.9`, `zeroize 1.9.1` — the exact versions already locked for the
  TLS Libs. No cryptographic algorithm is written here. RustCrypto crates are
  widely used but `p256`/`aes-gcm` have not all received independent formal
  audits; see each crate's own security statement.
* **Authority:** the Core artifact has **zero imports** and the Component has
  **zero imports**. Every key, nonce, salt and random value is supplied by the
  caller from its own CSPRNG. No entropy, clock, file, network or key storage.
* **Views:** `root/artifact.wasm` (Core, 105,779 B), `root/component.wasm`
  (Component, 111,885 B), generated Rust Core SDK and Rust Component SDK
  (Wasmtime 49), `core-abi.json`, `SKILL.md`, `references/agent-delta.json`,
  research-only `LICENSE` and verbatim third-party notices in `root/licenses/`.

## Verify and use

```sh
node verify.mjs --perf                     # Node
deno run --allow-read=. verify.mjs --perf  # Deno
bun run verify.mjs --perf                  # Bun
```

`verify.mjs` checks every file against `SHA256SUMS`, the Root manifest
identity and `imports=[]`, then runs FIPS 180-4, RFC 4231, RFC 5869 and
RFC 6979 known answers, recomputes the RFC 8291 Section 5 Web Push message
byte-for-byte, verifies the RFC 8292 VAPID example JWT, checks 60+ malformed
inputs return closed error codes, and checks persistent-instance memory.

JavaScript (Node/Deno/Bun, no dependencies):

```js
import { CryptoCore } from './crypto-core.mjs';
const lib = await CryptoCore.fromBytes(await (await import('node:fs/promises')).readFile('root/artifact.wasm'));
const key = crypto.getRandomValues(new Uint8Array(16));   // Host CSPRNG, never the Lib
const nonce = crypto.getRandomValues(new Uint8Array(12)); // unique per message under this key
const sealed = lib.call('aes-gcm-encrypt', key, nonce, new Uint8Array(), new TextEncoder().encode('hi'));
const opened = lib.call('aes-gcm-decrypt', key, nonce, new Uint8Array(), sealed.ok); // { ok } | { err }
```

Rust (Component, Wasmtime 49): depend on `root/bindings/rust-component`,
load `root/component.wasm`, link nothing, then call
`lib.wasmc_crypto_primitives().call_p256_ecdsa_sign(&mut store, &key, &msg)?`.
See `consumers/component-rust`. Core artifact on Wasmi 2.0.0 and Wasmtime
49.0.2: `consumers/core-engines-rust` (run from a repository checkout; it
uses the product's `sdk/wasmc-core-runtime` for import inspection).

## Evidence and boundaries

Maintainer qualification (Wycheproof, OpenSSL differential, pyca/cryptography
and LibreSSL interop, reproducible cold rebuilds, Runtime matrix, timings) is
recorded in `.agents/workstreams/WS-20261201-wasmc-crypto-v1/` of the
repository at the release commit. `authoring/` contains the four authored Lib
files, the Lib-scoped Cargo.lock (a strict subset of the cohort lock), the
registry/policy projections and the producer refresh receipt.

Not claimed: ordinary WAsmC-source (`.wasmc`) calls of this Lib through the
canonical Host SDK, admission into the v0.0.31 current catalog/LibSearch index,
mobile/physical-device runs, key custody, side-channel resistance beyond the
upstream crates' constant-time design, or production readiness. This bundle
is governed by the WAsmC Research-Only Non-Commercial License 1.0; third-party
notices keep their original licenses.
