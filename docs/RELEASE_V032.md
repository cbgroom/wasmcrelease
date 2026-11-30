# WAsmC v0.0.32

This compiler release emits the complete prepared cold-export parameter counts
for a Canonical Host table transaction. The external ABI, provider and Lib
artifacts are carried forward from v0.0.31.

Use the [checked read profile](../examples/current/canonical-checked-results-v2/checked-profile.json)
for checked service results and the
[table transaction profile](../examples/current/canonical-host-v031/table-transact-profile.json)
for atomic table writes. Each profile pins its JSON Root, template, bindings,
prepared Wasm and cold producer source. The compiler and CoreLib are shared.
The Host applies its own authority to each compiled application.
