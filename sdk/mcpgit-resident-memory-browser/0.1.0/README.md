# Memory-next Browser SDK 0.1.0

This SDK is a WAsmC v0.0.35 release candidate. Import `resident.mjs` as a
browser ES module. It carries its own WebAssembly and exposes the programmable
Table store, row history, AgentIR and durable OPFS or IndexedDB storage.
`component.wasm` and `lib.wit` describe the separate WASI Preview 2 component.
The WAsmC Core/Component Root `mcpgit-resident-memory@0.2.0` remains distinct.

Use `exportWorkspaceBackup` to emit the Git-compatible archive, and
`restoreWorkspaceBackup` to restore one through an archive reader.
The separate Node-only `workspace-git-reader.mjs` provides
`openWorkspaceGitReader` for a trusted host with Git. The host owns remote
authentication, push, fetch and commit selection. Browser recovery supports
verified backup and fast-forward restore. Divergence is rejected and automatic
merging is outside this SDK.

`sdk.json` binds the exact distributable files and browser receipt.
`SHA256SUMS` covers the four runtime and interface payloads. The Chrome receipt
covers a real local bare Git remote, independent clones, empty and incremental
restore, and recovery after interruption.

Use WAsmC LibSearch with the current catalog SHA256 and the published SDK
manifest SHA256 to search the browser delivery:

```sh
node scripts/wasmc-lib.mjs search git backup \
  --catalog-sha256 "$WASMC_CATALOG_SHA256" \
  --browser-sdk-sha256 "$MEMORY_BROWSER_MANIFEST_SHA256"
```

See `LICENSE` and `licenses/` for the distribution terms and bundled
dependency notices.
