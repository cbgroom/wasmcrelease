# WAsmC v0.0.35

- The Native Compiler CLI can compile and run managed Apps with the bundled
  CoreLib. Command-line options set source, output, memory, and fuel budgets.
- Canonical Host callers can set a smaller source budget and receive the
  observed UTF-8 size and effective budget when a source is too large.
- LibSearch uses the current bound catalog for JSON and UTF-8 discovery hints.
- The [Memory-next Browser SDK](../sdk/mcpgit-resident-memory-browser/0.1.0/)
  provides browser storage and Git archive backup and restore. Its manifest
  SHA256 is `df2576c7de42cf93e8714ed874abca34d5efbe54919881c3743657b9f8497a3e`.
  The original `mcpgit-resident-memory@0.2.0` Root retains its existing bytes.

The [v0.0.34 compiler delivery](RELEASE_V034.md) carries forward the same
Wasm, gzip, and CoreLib bytes. The release channel and package manifests
identify the qualified and distributed files.
