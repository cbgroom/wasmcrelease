# MCPGit Resident Browser SDK 0.3.0

This release contains the JavaScript SDK, its component, index Workers and
host Git reader. Serve both index Worker modules next to `resident.mjs`.
The SDK uses the `mcpgit:resident-memory@0.1.0` WIT package and adds the
`Store.openPacked` constructor alongside the existing constructor.

For checkpoints and cold first writes enable `pagedFirstWrite` and
`incrementalCheckpoints` when opening a durable Store. Pass the original
root and checkpoint factory and an `openCheckpointPacked` factory that
calls `memory.Store.openPacked` with the same memory and history policy.
The previous canonical checkpoint and journal remain valid recovery sources.

The JavaScript, Workers and Component must be taken from this same version.
The license and dependency notices apply to the packaged artifacts.
