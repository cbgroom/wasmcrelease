# WAsmC 0.0.36

WAsmC v0.0.36 adds bulk byte operations and fixed-width endian access through
Std 1.6.0. The ordinary `bytes::` route and the generated Rust SDKs use
the same Std Root and checked CoreLib transport. The compiler is delivered
as Wasm and gzip after Wasm 2.0-compatible Binaryen `-Oz`.
The catalog retains the published JSON 0.2.4 and crypto 0.0.2 Roots.
Runtime memory budgets and explicit Host input bounds apply.

Start with [AGENTS.md](AGENTS.md) or [agent-quickstart.json](agent-quickstart.json).
Read [agent-release-orientation.json](agent-release-orientation.json) and run its
check for the published immutable identity. `release.json` and channel files
own lifecycle; product presence does not establish a released stage. Pin an
immutable tag or full commit before constructing CDN URLs.

The product permits non-commercial research only. Read [LICENSE](LICENSE) and
[license-policy.json](license-policy.json); commercial and production use
require a separate written license. Original third-party notices accompany
complete Roots and Native packages. Earlier immutable grants remain unchanged.

## Compiler and embedding

Use `current/wasmc.mjs` for ESM, `current/wasmc.global.js` for classic scripts,
or `current/wasmc_compiler.wasm` for raw Core. The Runtime/Registry bootstrap
carries the same compiler. The authority is
[current/compiler-release.json](current/compiler-release.json).

```sh
node scripts/current-compiler-integrity.mjs --require-qualification
node scripts/test-current-compiler.mjs
node examples/current/standard.mjs
```

Node, Bun and Deno consumer checks are separate evidence. The Native CLI runs
with Wasmi2.0.0; explicit AOT uses Wasmtime49.0.2. Native packages bind their
source commit, compiler, target, executable, lockfile and original licenses.
Linuxx64/Linuxarm64/macOSarm64/Windowsx64/Windowsarm64 are required targets;
macOSIntel is an additional observed target. Cross-compilation alone does not
establish downloaded-consumer execution.

## Library-first selection

Follow [Library-first discovery](skills/wasmc-lib-discovery/SKILL.md).
The pinned catalog owns complete Roots, WIT, SDK views and dependency notices.
Its 44 package routes and 345 API routes give 389 exact search entries.

```sh
node scripts/wasmc-lib.mjs search "base64 decode" --catalog-sha256 cb30b31f7660c4e5d680d1c593229993bb56b83506f135e373248ff6e24e0874 --limit 8
node examples/base64/run.mjs
```

Search discovers candidates; resolve verifies the exact catalog, manifest and
Root inventory. Installation uses a separately pinned lock and no-clobber
destination. Read each Root's Skill, WIT and declared profile before using it.
Seventeen native-source rows are source-only. They do not imply executable or
physical-device qualification.

[Std 1.6.0](current-libs/wasmc-std/1.6.0/) includes generated Core and
Component Rust SDKs. Its Core import uses CoreLib (ABI 4.9.0) with ABI
namespace 4.9.0. [LibSearch 0.6.0](current-libs/wasmc-lib-search/0.6.0/) provides
full-index lookup and paginated search. The matching CoreLib is
`current/lib_core.wasm`.

The complete [JSON 0.2.4 Root](current-libs/wasmc-json/0.2.4/) includes typed
JSON document operations and UTF-8 byte conversion. Ordinary WAsmC applications
use the generic [Canonical Host SDK example](examples/canonical-host/) to bind
the selected Lib and application Host contracts. The SDK owns the generated
caller, plan and memory bindings. Application source calls the typed API.

## Language and external effects

Read [LANGUAGE.md](LANGUAGE.md), [LIB.md](LIB.md) and
[HOSTING.md](HOSTING.md). Ordinary-source `u64` is supported; `char`, ordinary
async source and a direct public Map result remain independently unsupported.
Resident/local managed values and public Component values have distinct
contracts. Use manifest-owned SDK paths and explicit ownership/cleanup.

Inspect every import and compare it with an application-owned exact allowlist
before instantiation. Imports request effects; installation supplies no Host
capability. System Telemetry supports its declared Component resource view;
ordinary-source direct resource methods remain unsupported. Client Foundation
and Gateway remain incubating.

See the [v0.0.36 delivery notes](docs/RELEASE_V036.md) and the [v0.0.33 crypto admission](docs/RELEASE_V033.md).
