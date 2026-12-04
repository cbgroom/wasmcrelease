---
name: release-integrity
description: Maintain WAsmC public release artifacts, manifests, checksums, version selection, provenance, and publication without exposing private source or weakening immutable identity.
---

# Release integrity

## Mental model

This repository is a source-free delivery boundary. A release is one atomic
set of compiler bytes, facade, matching Libs, metadata, examples, manifest,
provenance, and checksums admitted by the private source authority. A branch or
CDN alias is discovery state; an immutable tag or full commit is package identity.

## Rules

- Inspect the exact public tag and mutable branch independently.
- Build and verify private compiler and CoreLib inputs on maintainer-controlled
  compute. Receive the approved source-free artifacts and release-safe build
  receipts by upload. Verify the exact admitted Source revision, build evidence,
  and artifact SHA-256 digests against the delivery inputs.
- GitHub Actions is the public repository's qualification lane. Use it to build
  public-source deliverables and test the exact staged consumer artifacts.
  Private Source qualification uses the maintainer-run build and test receipts.
- Future public Lib implementations are different: once authored under the
  `libspec/` Refresh V2 contract, they are intentionally rebuilt from public
  WIT + Rust delta + thin adapter source through `scripts/lib-refresh-v2.mjs`
  and one reviewed external WAsmC producer. Do not hand-maintain per-Lib Cargo
  projects, wit-bindgen boilerplate, Core ABI receipts, SDKs, or package roots.
  Historical `libsrc/` projects are migration input, not the future authoring
  contract.
- Compiler modification approval never implies source-publication approval.
  Open Wasmi/Wasmtime glue, Host adapters, CLI and tests may be built here against
  admitted Wasm artifacts; private compiler source, implementation-bearing source
  maps, build archives and private-source caches must not enter public delivery.
- Accept new binary packages only with the private clean synchronized source
  commit, toolchain/profile, behavior evidence, and matching public files.
- Git checkout must preserve exact delivery bytes on every platform. Disable
  automatic newline/text filters with the repository attributes contract;
  generated WIT/SDK/metadata are hash-bound products, not editable formatting.
  Windows CRLF transformation is an integrity failure, not engine incompatibility.
  Reproduce it with controlled checkout and retain rejection tests; never relax
  the digest check or rewrite admitted payloads to conceal the failure.
- Keep version, Lib contracts, JavaScript exports, examples, manifest,
  provenance, package index, and release notes consistent.
- Exclude reproducible local build outputs such as Cargo `target/` directories
  before regenerating repository checksums; package integrity must not absorb a
  maintainer machine's cache.
- Existing tags are append-only. Move only the mutable discovery pointer when a
  new immutable version has passed admission.
- Documentation on mutable `main` may describe work in progress only when it is
  labeled as such; released capability must be checked against the immutable tag.

## Release execution

For a formal release or a stalled publication, use the
[release critical path](references/release-critical-path.md). Preflight the
real consumer commands and production lifecycle projection while preparing
the candidate. Reuse verified evidence for unchanged inputs, recover failed
checks at the smallest supported scope, and confirm publication through
anonymous downloads and installed execution.

Upload only declared consumer deliverables and their integrity metadata.
Never create or upload a whole-repository source or checkout archive as a
Release asset. Use the immutable Git tag for repository access. Downloadable
Native and Runtime packages keep their own package manifests and checksums.

## Validation judgment

### Current-source preflight for the next product

New candidate creation after0.0.20 first calls `lib-current-release-preflight.mjs`.
It derives the union of original candidate and historical package identities,
then requires all current registered implementations in ONE successful refresh.
Supply the independently chosen absolute run, receipt SHA256 and producer
SHA256 explicitly. An old catalog, pending disposition, subset refresh, stale
source/lock/generator, or self-rehashed package cannot satisfy this early gate.
Every refreshed row binds `root_inventory_sha256` for the complete package tree,
including otherwise unreferenced additions. Older receipts without that pin must
be regenerated, not relabeled or backfilled. The gate does not infer a native
source package is compiled, or a Component SDK is an ordinary Core SDK.

This is a source/Q0 prerequisite, NOT replacement admission. Existing route,
license, exact candidate, Pi, integration and channel gates still apply. A green
preflight never means Q1/Q2/Q3 or publication. The current route/product assembler
must also be migrated to the normalized index before next-product freeze; do not
use the old LSI catalog/18-root product projection as the new42-identity product.
Historical immutable candidate verification remains read-only and unchanged.

### Explicit compiler-only HEAD convergence

When the user explicitly requests the latest compiler for CDN and removal of
obsolete compiler versions from HEAD, a separately named compiler-only
distribution may bind clean qualified producer bytes, every facade/Runtime
carrier and unchanged matched Lib inputs in `current/compiler-release.json`.
Its independent singleton and behavior checks must pass before publication.
Do not call this a new whole-product release, alter old prod/tag identities or
refresh old whole-product manifests around the new bytes. Preserve the expected
old-product drift rejection. Multiple delivery carriers are permitted only when
every raw/embedded compiler has the one independently pinned SHA256. Delete old
raw copies or make source-only routes forward to current; no obsolete embedded
compiler may survive under a compatibility filename. Pin the public commit for
CDN consumers and verify downloaded bytes. All18/Pi/full-product admission
remains separately owned and uncompleted until its own gates pass.

For a new version's dev/main/prod publication or promotion, first read
[release channel contract](../../../docs/RELEASE_CHANNELS.md). A suffix-free prod
is a promotion of one qualified product digest set, not a rebuild or a stable1.x
claim. Prerelease stages never advance the default prod discovery pointer.

Raw credential hits must remain visible even after explicitly authorized false-positive classification. The 2026-09-13 approval admits only the two exact historical compiler-carrier Git blob identities in `scripts/scan-reachable-credentials.mjs`: AWS-format matches must lie wholly inside the canonical Base64 literal, decode to the fixed reviewed compiler digest, validate as import-free Core Wasm, and pass all nine detectors on decoded raw bytes. Unknown blobs/digests, extra or outside matches and any decoded finding reject. No path-wide ignore, history rewrite, skip or general detector exception is permitted. Keep `--raw-only` rejecting evidence and a committed-then-deleted credential negative test. Admission requires zero unresolved findings, zero skipped blobs and zero scan errors, not a false claim that raw findings never existed.

The 2026-10-04 user approval additionally admits exactly the current compiler
carriers `3e17b25116f868ab49b17f90021bbe7c061217ac` and
`b1a46490f52a5f41b4187a72cd283666cc82f565`, decoded SHA256
`032a408b7435333f65f3bc80ef2f5646edf829698bc384a276076bff8d64666a`.
This changes only the exact reviewed tuple set, not detector/literal/decode/import
rules. Preserve seven raw findings including the old cases; altered new carriers
must still reject. Use `scripts/test-credential-scan.mjs` for these boundaries.

Hash equality proves byte identity, not behavior. A release needs both package
integrity checks and executable JavaScript/Rust behavior evidence. Report
browser, CDN, deployment, AOT, or compatibility scope only when actually run.

Candidate reopen must pin the manifest itself and product files to independent
expected identities from the selected trusted checkout/producer receipt. A
package cannot authorize replacement bytes by rewriting its own manifest.
Exercise actual verification failures on mutated package copies, including
self-rehashed replacement, path/inventory drift and linked files/directories;
a test that merely compares two hashes is not a reopen rejection test.
Canonical resource-new/drop intrinsics are not OS Host authorities, but must
still match an explicit exact import set. Source-free consumers may copy public
SDK/driver glue and WIT, never Lib implementation or machine build caches.

Use `./scripts/validate-maintainer.sh` for repository consistency, then run the
host journeys selected by `release-host-integration`.

After changing a tracked delivery file, run `node ./scripts/refresh-integrity.mjs`
after staging only the intended paths and before validation. The checksum
generator walks candidate files excluding .git, target, .DS_Store and temporary
outputs; verify every included file is intended and staged before admission.
Review the resulting
manifest and checksum diff; generated hash consistency does not authorize or
validate the underlying change.

### Pre-candidate workstream exception

Do not apply that refresh rule mechanically to an early workstream branched
from an already immutable prod release when the workstream intentionally changes
files frozen by that prod candidate and no new release/product candidate identity
has been allocated yet. Refreshing in that state rewrites the old version's
`release.json`, `manifest.json`, and provenance inventory around future bytes,
which can be internally hash-consistent while being semantically false.

In this pre-candidate state:

1. keep the immutable tag, prod pointer, old candidate manifest, and old release
   identity files byte-unchanged;
2. require focused workstream tests and explicitly prove that the old candidate
   rejects the changed tree as product drift;
3. label the branch as unreleased/future-version work;
4. once the new product set and version are intentionally frozen, create the
   new candidate identity, then refresh/stage global integrity metadata and run
   the full release validators.

An integrity script returning PASS after relabeling future bytes as an old
release is not sufficient semantic evidence; version identity is part of the
contract.

### Future Lib license admission

For a new candidate after immutable0.0.20, require the original all18 selected
v2 target roots before candidate creation and on every reopen. Do not replace
that denominator with migration progress or the historical22-route inventory.
Each explicit bounded license snapshot must agree with both the selected catalog
and independent candidate product inventory. A Rust SDK that is carried or
declared in its manifest must carry its exact Cargo manifest and bind the root
LICENSE; deleting a file from an inventory does not erase that obligation.
The candidate builder packages the checker dependency and the selected current
roots/catalog. Guard with scripts/test-future-lib-license-admission.mjs.

This proves declaration and byte-identity transport only. Complete actual
dependency notices, compatibility review, private producer/runtime/SDK behavior,
route closure and exact-candidate Pi remain separate required evidence. Preserve
all old roots, prior grants, frozen candidates and immutable tags unchanged.

### Declared third-party notice data

Verbatim third-party notice text retains its original license; its presence is
not an unauthorized first-party grant. Exempt only exact declared dependency
notice bundles after a separately reviewed catalog digest in current-v2 policy,
catalog/manifest identities, all snapshot bytes, research-only root LICENSE and
bounds pass. Never infer or refresh that pin from suspect package bytes, skip a
whole directory, exempt root LICENSE, or accept undeclared/linked/drifting data.
Legacy omission grants no exemption. Guard with test-declared-thirdparty-notices.
Future candidate inventory must also bind the selected policy, catalog and
checker dependencies. This is an identity/data classification gate, not proof of
actual linked dependency completeness, legal compatibility or runtime/release.

### Canonical0.0.21 compiler carrier identity
The canonical0.0.21 compiler rebuild additionally binds exact carriers
0e8b0c19bf13b15d0e1242272b83b5adf9583be7 and
ccb6f7b862db4b061feca6f48624ef2c1c446f03 to decoded SHA256
42c27913120d4ecf8a05ed990287767296aba9ae3b5af0a4e7ede182d5ad998c.
Classification follows independent current transport literal/roundtrip,
validator/import0 and all-nine decoded detector proof, after the clean qualified
canonical private rebuild. It is reviewed mechanical transport identity under
the user's authorized release maintenance; do not invent a new human exact-hash
approval. Preserve all11 raw finding objects and require zero unresolved/skipped
or scan errors. Changed tuples and outside/decoded findings still reject.
This does not complete whole42/Native/Pi/candidate/channel admission.
