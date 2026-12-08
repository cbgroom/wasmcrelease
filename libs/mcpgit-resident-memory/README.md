# MCPGit Resident Memory

This directory contains the existing Core and Component library. The
Memory-next Browser SDK is published independently.

[Browser SDK 0.2.0](browser/0.2.0/) is the CDN distribution of the exact
[GitHub release](https://github.com/cbgroom/wasmcrelease/releases/tag/memory-next-browser-v0.2.0).
The Browser entry is `browser/0.2.0/resident.mjs`, which embeds its WASM core.
The separate Component remains available, with its WIT and notices alongside it.

For a pinned jsDelivr URL use an immutable Git revision for the browser
directory. The equivalent release-tag URL is:

```text
https://cdn.jsdelivr.net/gh/cbgroom/wasmcrelease@memory-next-browser-v0.2.0/sdk/mcpgit-resident-memory-browser/0.2.0/resident.mjs
```

The [SDK manifest](browser/0.2.0/sdk.json) pins the version, producer and
per-file hashes. Its SHA-256 is
`e9c32349241e89fd6aaddf5de371bfc73327839adcdf1e5297578c8d062a772b`.
