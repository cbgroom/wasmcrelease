# Memory-next Browser SDK intake for WAsmC v0.0.35

Target is the release receiving branch `work/WS-20261204-glue-lib-usability-v1`.
Task32 owns the subsequent candidate freeze, product qualification and publication.

The Browser SDK is `mcpgit-resident-memory-browser@0.1.0`.
Its manifest is `sdk/mcpgit-resident-memory-browser/0.1.0/sdk.json`,
SHA256 `df2576c7de42cf93e8714ed874abca34d5efbe54919881c3743657b9f8497a3e`.
The private producer revision is `e1baa86ece29d36331c71c39cf4564ab44e50f73`.
The Component was built offline with Rust 1.99.1 and remapped paths, stripped
with wasm-tools, validated, and bundled with jco 1.43.0 and esbuild 0.25.9.
The Chrome Git receipt is tied to the delivered files through the SDK manifest.
The original Memory Core/Component Root tree matches the v0.0.34 tree
`4b8fc1b33c0e535f7bbc7159e0448321710d4e2d`.

Run `node scripts/test-memory-browser-sdk.mjs` after assembling the candidate.
The LibSearch Browser route uses the catalog-selected compiled engine and an
independent SDK manifest SHA256. The release assembler validates the SDK and
includes the browser package and verifier in the candidate product set.
Publish the SDK manifest digest alongside the release's catalog digest so
consumers can select the Browser route by exact identity.

The package test covers actual Chrome OPFS export, Git push into a local bare
remote and independent clones, fast-forward with two deltas, empty restore,
incremental IndexedDB restore and resume after interruption. Negative controls
reject corrupted archives, divergent remotes and divergent local histories.
The public test covers the actual compiled LibSearch path, manifest and payload
tampering, empty search and pagination, and the original Memory Root hit.

The generic maintainer orientation reaches the shipped source-free JSON
projection and fails its authored Rust inventory assertion on the unchanged
starting commit. The Browser SDK targeted checks pass independently.
