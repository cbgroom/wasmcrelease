---
name: wasmc-lib-discovery
description: Find exact current WAsmC package/API implementations before writing algorithms or data operations; select complete digest-bound Roots and verify actual behavior.
metadata:
  parent_skill: "wasmc-lib"
---

# Library-first discovery

Use the v0.0.38 product’s `catalog/libs-current-v2.json`, independently pinned
below. It binds 44 complete current package Roots, including 17 native-source
packages. LibSearch 0.6.0 executes lookup and paginated search over 44 package and
345 API routes. A search result establishes discovery; channel authorities
establish release. Native-source delivery does not establish executable or
physical-device support.

## Find an implementation

Run from the verified immutable product or tooling root:

```sh
node scripts/wasmc-lib.mjs search "base64 decode" --catalog-sha256 14ed28871413b776608bc476f95379fe010e8d22a8173210e3ad8239f3aec688 --limit 8
node scripts/wasmc-lib.mjs search "counter" --catalog-sha256 14ed28871413b776608bc476f95379fe010e8d22a8173210e3ad8239f3aec688 --limit 8
```

Find Resident Memory delivery profiles with either exact package ID.

```sh
node scripts/wasmc-lib.mjs search --package mcpgit-resident-memory --catalog-sha256 14ed28871413b776608bc476f95379fe010e8d22a8173210e3ad8239f3aec688
node scripts/wasmc-lib.mjs search --package mcpgit-resident-memory-browser --catalog-sha256 14ed28871413b776608bc476f95379fe010e8d22a8173210e3ad8239f3aec688
```

The first query returns identity
`wasmc-std@1.6.0/base64#try-decode-standard` and WIT route
`wasmc:std@1.6.0/base64#try-decode-standard`. The response has schema
`wasmc.public-current-lib-search/std-replacement-v1` and `result.tag=ok`; results are in
`result.value`. Each hit contains identity, package_id, version, profile,
source_path, wit_route and exact delivery pins. Read the corresponding catalog
row's `root`, then its pinned `lib.json`, Skill and WIT. Relative artifact paths
belong to that Root. Do not infer old hit fields or reconstruct an SDK path.

The Resident Memory package hit lists all three delivery profiles. Use the
Browser SDK package query for its ES module and exact WIT identity. The browser
package is delivered as an SDK while the Core and Component share a Lib Root.

All query tokens must match with ASCII case folding and stable identity order.
Use explicit `--offset N --limit N` pagination. The default page size is 64. Package/profile
and bound-only filters are explicit. No match describes this finite index.
Use shorter concrete words or read the exact target WIT before writing missing
bounded glue. Search does not choose versions or grant semver fallback.

## Select and execute

1. Select the exact package version, catalog digest, manifest digest and
   complete Root inventory digest under the caller's instruction or policy.
   `resolve` requires all three independent digests and mechanically verifies
   the complete packaged Root. Its `verified=true` reports byte verification;
   `authority_granted=false` and `engine_admission=separate` remain explicit.
   Search, resolution and behavior checks do not grant caller approval. Carry
   out the requested read-only verification and report approval separately.
   The selected Root binds WIT, Core/Component or native-source view,
   generated SDK, agent metadata, licenses and original notices.
2. Install only with an independently approved lock digest and explicit mirror.
   Installation preserves complete bytes and rejects an occupied destination.
   Use the documented current commands; immutable older catalogs are historical
   authorities for their own artifacts.
3. Check the Root's delivery kind, runtime profile and every actual import.
   Std 1.6.0 Core uses the pinned CoreLib provider (ABI namespace 4.9.0). Installation supplies no
   Host permission. Core, Component, native-source and device evidence differ.
4. For Base64 run [the actual behavior oracle](../../examples/base64/run.mjs).
   It checks encode/decode, invalid input and explicit resource cleanup on the
   pinned Std 1.6.0 and CoreLib bytes. Its default invocation uses the packaged Root
   and reports `installed_root_verified=false`; it proves no installation.
   The documented `--installed` form verifies the actual installed directory
   separately. Report the exact package and WIT APIs, resolver verification and
   observed output. Read `release.json` and `channels/prod.json` before stating
   release or installation-route availability. An installable route is not
   evidence that this task installed the package.

Missing identity, digest drift, unsupported engine or capability blocks that
route. Never invent private handles, hidden effects or third-party publication.
