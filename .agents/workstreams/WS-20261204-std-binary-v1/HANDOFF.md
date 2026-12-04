# Std binary buffers and endian operations

Base v0.0.35 and Std 1.5.2 are immutable. The new Std 1.6.0 authoring
adds batch list import/export, append, range overwrite, overlapping copy,
resize and truncate. It covers signed and unsigned 16-, 32- and 64-bit
values in both byte orders. Checked operations distinguish bounds and
allocation errors.

The Rust delta was recovered from the exact published Std 1.5.2 authoring
receipt. This carries forward the existing memory-based capacities and
map removal semantics rather than reviving the legacy fixed-cap delta.
The candidate Component was built with edition 2024 from the locked
cohort and executed through JCO. The focused test passed 1 MiB import,
2 MiB append, overlapping copies, 36 numeric cases and failure atomicity.
This is a candidate Component, with no release stage advanced.

Next qualify raw Core and the ordinary WAsmC path using the existing
memory and resource contracts. The current CoreLib has packed list
transfers and scalar ByteBuffer access. Check atomic resize and append
against the real provider before choosing bindings. Keep the product
compiler version and bytes fixed throughout qualification.
