# WAsmC 0.0.38

WAsmC v0.0.38 refreshes Resident Memory discovery. The default library search
reports Core, Component and Browser SDK delivery profiles. The Browser SDK
entry selects Memory-next 0.3.0. The WAsmC compiler and the published Std
1.6.0 and LibSearch 0.6.0 binaries retain their previous bytes.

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
node scripts/wasmc-lib.mjs search "base64 decode" --catalog-sha256 14ed28871413b776608bc476f95379fe010e8d22a8173210e3ad8239f3aec688 --limit 8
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

See the [v0.0.38 delivery notes](docs/RELEASE_V037.md) and the [v0.0.33 crypto admission](docs/RELEASE_V033.md).
