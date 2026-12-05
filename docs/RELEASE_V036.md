# WAsmC v0.0.36

- Std 1.6.0 adds 19 byte-buffer operations. The ordinary `bytes::` route
  supports bulk copies and updates, overlap-safe copying, and fixed-width
  little-endian and big-endian reads and writes.
- A single Std installation provides the ordinary WAsmC binding, Core Wasm,
  Component, and generated Rust Core and Component SDKs for all 92 public
  operations. The checked byte operations use the existing WIT resource
  bindings and CoreLib transfer path.
- Bulk updates use the runtime's memory budget. A failed allocation leaves
  the original buffer intact, and a caller can retry the operation.
- The portable compiler is delivered as Wasm and gzip. Both representations
  decode to the same compiler bytes.

Use the [current Lib catalog](../catalog/libs-current-v2.json) to select
`wasmc-std@1.6.0`. The current release channels identify the qualified
product and its installed file digests.
