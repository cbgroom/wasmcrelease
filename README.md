# WAsmC 0.0.35

WAsmC v0.0.35 retains the compiler built with Wasm 2.0-compatible Binaryen `-Oz`, with raw Wasm and gzip downloads. The import-free `wasmc-crypto` 0.0.2 Lib remains in the default
catalog: SHA-2, HMAC, HKDF, AES-128-GCM and P-256 ECDH/ECDSA, usable from
ordinary WAsmC through the Canonical Host SDK. The compiler, CoreLib and Host
ABI are carried forward unchanged from 0.0.32. The release retains JSON 0.2.4 for constructing values, applying ordered edits
and reading typed values from ordinary WAsmC and the Rust 2024 SDK. The
compiler and Host tooling accept larger inputs. Selected fixed limits on
ordinary collections and JSON operations have been removed. Execution memory
and explicit Host input bounds still apply.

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
Its 44 package routes and 326 API routes give 370 exact search entries.

```sh
node scripts/wasmc-lib.mjs search "base64 decode" --catalog-sha256 9ffc71c8e3e148fad4b5e7aaf72e2ed6d840c6692c4c5ad0227d1f9a4de02396 --limit 8
node examples/base64/run.mjs
```

Search discovers candidates; resolve verifies the exact catalog, manifest and
Root inventory. Installation uses a separately pinned lock and no-clobber
destination. Read each Root's Skill, WIT and declared profile before using it.
Seventeen native-source rows are source-only. They do not imply executable or
physical-device qualification.

[Std 1.5.2](current-libs/wasmc-std/1.5.2/) includes generated Core and
Component Rust SDKs. Its Core import uses CoreLib 4.12.0-candidate.1 with ABI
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

See the [v0.0.35 delivery notes](docs/RELEASE_V035.md) and the [v0.0.33 crypto admission](docs/RELEASE_V033.md).
