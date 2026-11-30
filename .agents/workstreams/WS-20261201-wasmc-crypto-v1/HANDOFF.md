# wasmc-crypto 0.0.1 standalone Lib

Task state: published. wasmc-crypto-v0.0.1 is a formal standalone release
(release 463868985, tag object 0e717fae -> bc458cbe, latest=false; GitHub
Latest stays v0.0.32). Receipts: qualification/formal-release.json and
qualification/main-ci.json Base origin/main f961d37d (v0.0.31 is the published prod product;
its tag v0.0.31 dereferences to d4e5eed3). This workstream releases one
additive, independently versioned Lib (`wasmc-crypto-v0.0.1`, latest=false)
and does not create, refreeze or promote a whole product version.

Decision and build route: see DESIGN.md. The existing TLS Roots cannot expose
primitives through their session-only WIT; a new import-free value Lib reuses
the exact RustCrypto versions already locked for TLS. The unchanged generic
refresh runner plus the real `wasmc lib build/verify` producer (built from the
v0.0.31 compiler Source 05696756) produced an 18-file Root; two independent
cold caches produced identical bytes. The public refresh on origin/main itself
rejects at preflight (source-free projection since 774c8b21); that is recorded,
not relaxed. libspec registry/policy/lock stay byte-pinned to v0.0.31.

Evidence (qualification/): refresh-determinism, lock-subset (74 crates.io
packages, all at cohort-lock versions, .crate checksums verified),
q1-wycheproof-openssl (11681/11681: Wycheproof AES-GCM/HMAC/HKDF/ECDH/ECDSA
P1363+DER, Node 26.12.1-bundled OpenSSL 4.1.0 differential both directions, generic CoreCaller
conformance, 5000 malformed calls without trap), verify-node/bun (13/13 incl.
RFC 8291 byte-exact and RFC 8292 example), component-wasmtime49, core-wasmi2-
wasmtime49, interop-pyca-libressl. Timings are macOS arm64 (Apple M4 mac mini)
local measurements without network.

Open items outside this release: (1) admitting wasmc-crypto into the current
catalog/registry/LibSearch index needs a future whole-product version;
(2) ordinary `.wasmc` source calls through the canonical Host SDK are not
qualified; (3) the public libspec refresh path should be restored or formally
retired for the private Lib source authority; (4) LRIGIT remains on its own
pinned release and is not changed here.

Publication (2026-11-30): exact-commit CI 46479064696 passed 10/10 on attempt 2
after GitHub dropped two macos-15 jobs before runner assignment; only those jobs
were rerun. All six release assets matched local bytes on the draft and again
anonymously; raw.githubusercontent and jsDelivr served identical Root bytes
(jsDelivr briefly refused root/lib.json with its 50 MB package limit). The
extracted bundle verifies 13/13 on Node 26.12.1 and Bun 1.3.14.

Successor: ordinary WAsmC source cannot bind owned list payloads of result
values, so 0.0.1 is not callable from ordinary source. Catalog admission moves to
v0.0.33 with wasmc-crypto 0.0.2, which keeps every 0.0.1 function and adds -or
forms plus byte/frame helpers; see CATALOG-ADMISSION.md.
