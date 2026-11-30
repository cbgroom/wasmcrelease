---
name: wasmc-crypto
description: "Import-free RustCrypto primitives: SHA-256/384/512, HMAC-SHA256, HKDF-SHA256, AES-128/256-GCM and P-256 ECDH/ECDSA (ES256, raw and DER). Callers supply every key, nonce, salt and random value; no entropy, clock or key-storage authority."
metadata:
  wasmc:
    version: "0.0.1"
    parent_skill: "wasmc-lib"
---

# Lib usage

Parent ecosystem Skill: `wasmc-lib`.
Read `lib.wit` and `references/agent-delta.json`.
Reuse WIT and mature ecosystem knowledge; learn only declared deltas.

## Agent views

### Runtime
Default for WAsmC generation and execution. Read `lib.wit` as the complete semantic authority and prefer the shortest correct public operation for the task. Do not preload Rust implementation details.

### Developer
Use when developing, extending, or composing the Lib. Includes Runtime semantics plus complete WIT, Rust implementation, lifecycle, build, diagnostics, and composition details. Preserve the Runtime WAsmC path when evolving the Lib.
