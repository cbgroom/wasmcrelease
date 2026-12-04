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

The local producer generated the Std 1.6.0 canonical Core and Component
artifacts and Rust 2024 Component SDK for all 92 operations. Two warm builds
produced byte-identical complete inventories. Producer reopen verified
the candidate. The same candidate passed the raw Core and Component JCO
tests. The published v0.0.35 compiler ran the ordinary WAsmC fixture against
the candidate Core using explicit test bindings. A 4 MiB runtime memory
budget rejected a 5 MiB resize, preserved the existing bytes and permitted
a 1 MiB retry.

The established ordinary Std 1.5.2 binding still compiles and executes.
The unchanged compiler rejects the direct Std 1.6.0 resource projection
through the Canonical value adapter, reporting that Canonical values
cannot contain private resources. The draft scalar-record fallback also
failed in the projection probe. The generated candidate package has only
the Rust Component SDK view. The explicit test bindings qualify behavior
and serve as a comparison for a production binding.

The next integration step is to qualify the existing mixed WIT binding
with the byte-window and resource lifecycle path, emit the supported
ordinary Std binding, and install and execute both package views before
freezing a formal candidate. The v0.0.35 tag and default catalog remain
the published baseline.
