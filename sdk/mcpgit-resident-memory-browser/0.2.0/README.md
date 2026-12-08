# Memory-next Browser SDK 0.2.0

This standalone SDK release contains the browser ESM, the separately
consumable WASI Preview 2 Component, the public WIT, and a Node-side Git reader.
The ESM embeds its WASM core. Verify the SDK manifest and per-file
SHA-256 digests before installation.

The browser API provides OPFS and IndexedDB durable transactions, checkpoints,
AgentIR queries, and named Objects. Version 0.2.0 adds host-issued MessagePorts,
resumable workspace changes, transactional text and byte-range patches, and
durable scalar indexes with existing-table creation and removal.

Local databases written by an older SDK can be opened by this release.
Indexed table schemas require an SDK that maintains their postings. The
authoritative journal remains available to rebuild a rejected checkpoint.
Git backup and verified restore transport the browser journal.

The WIT remains `mcpgit:resident-memory@0.1.0`. The Component bytes and
distribution notices are carried forward from Browser SDK 0.1.0. Chrome
qualification covers OPFS and IndexedDB and a local Git fixture, with the
packaged browser and Node exports.
