# WAsmC v0.0.33

This release adds `wasmc-crypto` 0.0.2 to the default catalog, registry and
LibSearch index. It is an import-free Core Lib with SHA-256/384/512, HMAC-SHA256,
HKDF-SHA256, AES-128-GCM, P-256 ECDH and deterministic ECDSA (RFC 6979) with
DER conversion. Version 0.0.2 adds `-or` result forms and byte/frame helpers so
ordinary WAsmC can use the results; the 16 original APIs are unchanged.

The catalog is additive. Every v0.0.32 package row, registry row and index
entry is byte-identical; [the overlay check](../scripts/crypto-additive-overlay-v1.mjs)
verifies that and the new Root against the compiled LibSearch Core.
The compiler, CoreLib, Host ABI and the other 43 Roots are carried forward
unchanged from v0.0.32.

[The ordinary-source consumer](../examples/current/canonical-host-crypto-v033/)
compiles `.wasmc` source with the public compiler through the Canonical Host
SDK and runs it through its HTTP imports. It checks FIPS 180-4, RFC 4231,
RFC 5869 and RFC 6979 vectors, the RFC 8291 Web Push body byte for byte and the
RFC 8292 example token. All inputs are synthetic or published test vectors.
The Lib holds no keys; key custody, push delivery and subscriptions stay with
the Host application.
