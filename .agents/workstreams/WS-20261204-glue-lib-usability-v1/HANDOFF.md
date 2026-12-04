# Glue and Lib usability successor

The branch starts from public main at 7deb6daedf55b35344275a517ab0de679b6e045b.
The shipped v0.0.34 release remains pinned. Changes here are inputs to a future
candidate and do not advance the official discovery pointer.

The CLI now runs bundled CoreLib Apps through the existing managed compiler
export. Wasmi instantiates a digest-pinned CoreLib in each execution Store.
The ordinary build/run and Native AOT paths retain their existing formats.
Native compilation defaults to 16 MiB for source and output, with explicit
caller overrides for source, output, memory, and fuel. Diagnostics report
observed input or output size and the applied budget.

Discovery hints are tied to exported WIT routes and included in the candidate
index source fingerprint. Tests run the generated index against the existing
digest-verified Search Wasm and recover eight JSON results for `json parse`.
The public string guide now runs the qualification selected for the compiler
version and validates the Text Root against the current catalog.

Local evidence covers all four Native Rust tests, existing portable and AOT CLI
cases, three managed JS/Native parity calls, missing external Host binding,
2 MiB source byte parity, and input/output budget rejection. The discovery
generator has 13 passing cases and the existing quickstart, canonical frame,
and current collection checks pass.

Next candidate work must freeze the new index with the release's bound Roots
and run the Native and consumer qualification matrices. The generic authoring
validator already rejects the shipped v0.0.34 source-free JSON/Text projections;
the targeted consumer checks use their published artifact identities.
