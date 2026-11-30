# wasmc-crypto catalog admission plan

Status: proposed, not started. The standalone `wasmc-crypto-v0.0.1` release
does not change the current catalog, LibSearch index, libspec registry or
policy, cohort lock, channels or any product version.

## Where admission belongs

A standalone Lib reaches the current catalog only through a whole-product
version workstream. Precedent: Text 0.0.1 was released standalone on
2026-10-25 and admitted in v0.0.30 by `0466bb2a` ("Admit existing Text APIs
into current search resolve and verified installation"). That commit added
the Root under the version's admission tree, extended
`admission/current-composition-cohort-v1.json`, and recorded install, lock and
search qualification in the version workstream.

## Status

v0.0.32 was published by its owner without this Lib. Admission proceeds in
WS-20261201-v033-crypto-catalog-release (branch
work/WS-20261201-v033-crypto-catalog-release) for v0.0.33, based on the
v0.0.32 tag. The Root admitted there is wasmc-crypto 0.0.2: ordinary source
cannot bind the owned list payload of result<list<u8>, crypto-error>, so 0.0.2
adds an -or form for each of the 14 list-returning functions, an
aes-gcm-authenticate check and byte/frame helpers while keeping all 16 0.0.1
functions and their implementation.

## Steps for the admitting version

1. Inputs are the immutable release assets of tag `wasmc-crypto-v0.0.1`
   (Root manifest `ee96bd4f…`, Core `dd4aa0a7…`, Component `58b6c13c…`). Do
   not rebuild. Reproduce with the pinned producer only to prove identity.
2. Add the `wasmc-crypto` row to `libspec/registry.json` and
   `libspec/rust-policy.json` together with the seven crate pins already
   recorded in `lib-releases/wasmc-crypto/0.0.1/authoring/`. All 75 lock
   packages are at cohort versions (`qualification/lock-subset.json`).
3. Repair or explicitly scope the public refresh path first. On current main,
   `scripts/validate-lib-refresh-v2-source.mjs` rejects the source-free
   wasmc-json projection (pre-existing since `774c8b21`), which also fails
   `validate-maintainer.sh`, Lib refresh, Host file I/O and Host+Lib e2e
   workflows on main.
4. Regenerate the catalog, LibSearch index and cohort with the version's
   normal tooling. Qualify: install from GitHub and jsDelivr
   (`validate-lib-install.mjs`), LibSearch resolve of the 16 APIs, ordinary
   `.wasmc` source calls (not yet qualified), dual-engine Core and Component
   acceptance, license closure.
5. Publish through that version's normal release and channel flow.

## Open items carried to admission

- Ordinary `.wasmc` source call qualification.
- LRIGIT 0.0.29 compatibility is untested. LRIGIT is not changed here.
- Credential-scan allowlist lags the current `current/wasmc.mjs` carriers.
