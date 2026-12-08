# WAsmC public Agent entrypoint

This file is frozen inside the v0.0.37
product set; product presence is not lifecycle authority. Start with
`agent-quickstart.json`. For release orientation, read the validated compact
`agent-release-orientation.json` and run its named check. Open the full artifact inventory
in `manifest.json` only if that check fails. `release.json` and
`channels/dev.json`, `channels/main.json`, `channels/prod.json` decide lifecycle.
Construct CDN URLs only after reading the exact tag from `release.json`.
Pin that immutable tag or a full public commit; mutable main is discovery.

## License boundary

Read `license-policy.json` and `LICENSE`, then run
`node scripts/validate-license-policy.mjs`. This product permits non-commercial
research only. Commercial and production use require a separate written license.
It is source-available, not open source. Earlier immutable artifacts retain
 their accompanying licenses and grants. Original dependency notices are
included in complete Roots and Native packages.

## Start here

Use one matching quickstart route and its named oracle. Report exact identities;
when an identity is needed, copy its complete value and never use
an ellipsis or placeholder. Do not broaden a successful task into release history.

For algorithms, text, bytes and collections, follow
[Library-first discovery](skills/wasmc-lib-discovery/SKILL.md): search, read the
selected Root Skill/WIT, approve exact identity, resolve/install, check imports
and engine, execute the behavior oracle, then write missing glue.
For source, Rust Lib authoring and compiler capability boundaries, read
[the developer Skill](skills/wasmc-developer/SKILL.md).
For Rust SDKs, CLI or embedding, follow
[SDK discovery](skills/wasmc-sdk-discovery/SKILL.md).
Read [the decision model](docs/AGENT_DECISION_MODEL.md) when a state transition
matters. Qualification is evidence, not admission. Admission, product inclusion,
release, discovery and installation each require their own authority.

Compiler implementation source is private. Reviewed compiler Wasm and public
Host/runtime/SDK/CLI integration glue may be distributed. Compiler modification
permission does not grant compiler-source publication permission.

## v0.0.37 product capability contract

The product uses one portable Core Wasm compiler, CoreLib (ABI 4.9.0), Std 1.6.0,
LibSearch 0.6.0 and 44 current Lib identities. `current/compiler-release.json`
binds the compiler carriers and source build; validate them with
`node scripts/current-compiler-integrity.mjs --require-qualification`.
`catalog/libs-current-v2.json` binds complete current Roots. Its independent
SHA256 is `7a8e43764ed6fd7ea956aa4e8e2921d99f46da19c9112baf827b5f34361dc655`. The 44 package routes and 345 exported API routes form
389 index entries. Search runs the actual compiled Core implementation.
Seventeen native-source rows remain source-only and do not establish executable
Native or device support. Installation grants no Host authority.

Ordinary source supports `u32`, `u64`, signed integer values, documented control
flow, Option/Result and admitted aggregate positions. `u64` preserves width and
signedness. `char` and ordinary async source remain unsupported. A resident/local
Map is not a direct public Map value result. Copy ordered entries only when their
value semantics meet the application contract. Never expose raw handles, private
lanes, Store identities, lifecycle helpers or transfer plans in application source.

The complete 92-API Std contract has generated Core and Component Rust SDKs:
[Std 1.6.0](current-libs/wasmc-std/1.6.0/) and
[LibSearch 0.6.0](current-libs/wasmc-lib-search/0.6.0/).
`current/lib_core.wasm` supplies the matching CoreLib under ABI namespace 4.9.0. Core and Component
execution are separate profiles. Verify the selected Root's declared imports
and use its manifest-owned SDK paths; do not reconstruct paths or versions.

For JSON/bytes, select [JSON 0.2.4](current-libs/wasmc-json/0.2.4/) and follow
[the Canonical Host SDK example](examples/canonical-host/). The generic SDK
owns caller generation, transfer plans and memory bindings. Keep JSON parsing,
UTF-8 conversion and application decisions in the Guest/Lib; Host adapters
perform only the explicitly supplied effects. For static HTTP or read-only JSON, use
`examples/canonical-host/app/static.wasmc` or `app/json-read.wasmc`; these omit
unused Table/error imports through the same SDK packaging path.
Historical Roots retain their original manifests and notices:
[JSON 0.0.5](standard/wasmc-json/0.0.5/), [JSON 0.0.6](standard/wasmc-json/0.0.6/),
[Std 1.4.1](standard/wasmc-std/1.4.1/) and
[LibSearch 0.5.0](standard/wasmc-lib-search/0.5.0/).

For checked scalar/unit Host composition, use [the canonical checked Result fixture](examples/current/canonical-checked-results-v1/). It uses existing typed Result bindings and the separately selected published JSON0.0.7 Root. Its complete App requires a multi-memory engine; Bun1.3.14 validates compiler frames only.

For strings, find `wasmc-text` in the [current Lib catalog](catalog/libs-current-v2.json)
and open the Root declared there. Run `node scripts/test-current-string-support-v031.mjs`
to compile and execute the [ordinary string example](examples/current/string-support-v2/)
with the current compiler, Text Root and CoreLib pinned in its profile.

System Telemetry has a generated Component resource SDK. Its current ordinary
source direct resource-method route remains unsupported. Client Foundation and
Gateway surfaces remain incubating; their presence does not imply production
fleet acceptance or general external-effect exactly-once behavior.

## Execution and Host authority

Use `current/wasmc.mjs` for ESM, `current/wasmc.global.js` for a classic script,
or `current/wasmc_compiler.wasm` for raw Core embedding. Runtime and Registry
carry the same compiler identity. Node, Bun and Deno are independent consumer
hosts. Native `run` uses Wasmi2; explicit Native AOT uses Wasmtime49.0.2.

Compile the smallest complete source, inspect every generated import, compare
module/name/kind/signature with an application-owned exact allowlist, then
instantiate. Pure programs require `imports=[]` and `{}`. A declared import is
an effect request; it grants no filesystem, network, clock, randomness, process,
credential or device authority. Use bounded Host adapters and explicit failure,
cancellation and resource cleanup. Keep native-source, emulator and physical
 device evidence separate.

## Read-only checks

```sh
node scripts/current-compiler-integrity.mjs --require-qualification
node scripts/wasmc-lib.mjs search "base64 decode" --catalog-sha256 7a8e43764ed6fd7ea956aa4e8e2921d99f46da19c9112baf827b5f34361dc655 --limit 8
node examples/base64/run.mjs
```

Run the oracle for the selected task only. Frozen metadata describes product
capability; successful output is behavior evidence; channel receipts determine
which exact immutable product is released.
