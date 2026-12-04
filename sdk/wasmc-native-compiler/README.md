# Native WAsmC CLI integration glue (development)

> **Agent entry:** read [SKILL.md](SKILL.md) before generating integration code. Verify the pinned checkout/release status first.

This public source-free Rust CLI consumes the admitted `current/wasmc_compiler.wasm`; it contains no compiler source and never rebuilds compiler/CoreLib Wasm. During each platform build, `build.rs` verifies the admitted compiler digest and derives a target-local Wasmtime AOT image for the compiler. That `.cwasm` is a build derivative only; the checked-in Core Wasm remains the portable authority.

The user model is deliberately small:

```text
wasmc run INPUT.wasmc [scalar-arg ...]
    compiler AOT -> App Core Wasm -> Wasmi

wasmc run --managed INPUT.wasmc [scalar-arg ...]
    same compiler AOT -> managed App Core Wasm + bundled CoreLib -> Wasmi

wasmc build INPUT.wasmc -o OUTPUT.wasm
    compiler AOT -> portable App Core Wasm

wasmc build --target native INPUT.wasmc -o EXECUTABLE
    compiler AOT -> App Core Wasm -> Wasmtime AOT cache -> standalone executable
```

`run` is fixed to Wasmi for low cold-start overhead. It does not expose a runtime selector. Native build is the explicit high-performance deployment path. The generated executable contains target-local Wasmtime AOT bytes and can execute directly without the `wasmc` CLI. Native cache entries are rebuildable derivatives keyed by App Wasm identity, Wasmtime version, target, CPU feature set and AOT profile; delete the cache at any time and rebuild from the portable Wasm authority.

`Compiler::new(Limits)` creates an exclusive resident compiler instance from the build-time AOT derivative. Source/output size, linear memory and per-operation fuel remain bounded. Compiler bootstrap is independent from the per-compilation fuel budget; a trap or failed cleanup poisons the instance and callers must construct a new one rather than replaying an uncertain operation.

Use `run --managed` for programs that keep strings, collections and records
inside the App and take scalar arguments at the `run` boundary. The bundled
CoreLib is checked before use and lives in the same Wasmi Store. The embedding
SDK remains the entrypoint for extra Host imports and separately installed Lib Roots.

## Compiler operation limits

`Limits::default()` supplies 500,000,000 fuel units per compilation, 256 MiB
linear memory, and 16 MiB each for source and output. Fuel measures executed
Wasm work. Embedders pass an explicit `Limits` value; command-line callers can
set the following environment variables to positive integers.

| Variable | Unit |
|---|---|
| `WASMC_COMPILER_SOURCE_BYTES` | Input bytes |
| `WASMC_COMPILER_OUTPUT_BYTES` | Output bytes |
| `WASMC_COMPILER_MEMORY_BYTES` | Compiler linear-memory bytes |
| `WASMC_COMPILER_FUEL` | Fuel units per compilation |
A valid source can exhaust that operation budget. Report the full Wasmtime cause
chain, including `all fuel consumed`, and preserve the poisoned-instance rule.
Construct a fresh compiler after a trap; do not silently retry or increase limits.
A default-budget rejection is separate from source rejection and from portable
engine or language support. These limits do not establish a production capacity
or performance ceiling.

## Build and use

```bash
cargo +1.96.0 build --release --locked --manifest-path sdk/wasmc-native-compiler/Cargo.toml
sdk/wasmc-native-compiler/target/release/wasmc run examples/agent-start/01_add.wasmc 5 6
sdk/wasmc-native-compiler/target/release/wasmc run --managed sdk/wasmc-native-compiler/tests/fixtures/managed-collection.wasmc 7
sdk/wasmc-native-compiler/target/release/wasmc build examples/agent-start/01_add.wasmc -o /tmp/add.wasm
sdk/wasmc-native-compiler/target/release/wasmc build --target native examples/agent-start/01_add.wasmc -o /tmp/add
/tmp/add 5 6
```

The CLI refuses existing outputs. File writing is not claimed to be power-loss durable. Wasmtime serialized modules are target/configuration caches, never portable package identity.

## Cross-platform qualification

GitHub Actions builds this same source-free CLI on six desktop targets:

| OS | Targets | Runner |
|---|---|---|
| Linux | x86_64 / aarch64 GNU | ubuntu-24.04 / ubuntu-24.04-arm |
| macOS | x86_64 / aarch64 | macos-15-intel / macos-14 |
| Windows | x86_64 / aarch64 MSVC | windows-2025 / windows-11-arm |

Each package contains `wasmc`, this README, Cargo.lock, the root LICENSE, six original dependency-notice parts, their pinned inventory, and a manifest binding the exact public source commit, target, compiler digest, toolchain, runtime roles and file hashes. A downloaded-consumer job re-verifies the package and reruns byte-parity, Wasmi `run`, native build/direct execution and no-clobber checks without rebuilding the CLI.

Actions artifacts are development CI outputs, not immutable release assets. Existing release tags remain unchanged until an explicitly authorized promotion retains the already-qualified bytes rather than rebuilding them.
