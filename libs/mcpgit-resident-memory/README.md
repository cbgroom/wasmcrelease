# MCPGit Resident Memory

Use [deliveries.json](deliveries.json) to select a package for this library.
Each delivery declares its own immutable tag, manifest, entrypoint and WIT.

| Delivery | Use | Current package | WIT package |
| --- | --- | --- | --- |
| Core | Load standalone Core Wasm | `mcpgit-resident-memory@0.2.0` on WAsmC `v0.0.36` | `mcpgit:resident-memory@0.2.0` |
| Component | Use a Component Model host | `mcpgit-resident-memory@0.2.0` on WAsmC `v0.0.36` | `mcpgit:resident-memory@0.2.0` |
| Browser SDK | Use the browser ESM or the trusted Node Git reader | [Browser SDK 0.3.0](browser/0.3.0/) | `mcpgit:resident-memory@0.1.0` |

The browser-directory copy and the [GitHub release archive](https://github.com/cbgroom/wasmcrelease/releases/tag/memory-next-browser-v0.3.0)
contain the same Browser SDK. The browser entry embeds its WASM core.
The matching index Workers, browser Component and distribution notices are alongside it.

For a pinned jsDelivr URL use an immutable Git revision for the browser
directory. The equivalent release-tag URL is:

```text
https://cdn.jsdelivr.net/gh/cbgroom/wasmcrelease@memory-next-browser-v0.3.0/sdk/mcpgit-resident-memory-browser/0.3.0/resident.mjs
```

The [SDK manifest](browser/0.3.0/sdk.json) pins the version, producer and
per-file hashes. Its SHA-256 is
`e5b375134d83c717a97d1e0ba58a65551208faa338e8148c9f707e848da055cf`.
