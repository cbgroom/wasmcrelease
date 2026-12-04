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

Public qualification evidence on b18bd1c4. SDK guidance passed in
run 47293149212. LibSearch run 47293253136 intentionally reopens the official
product before the test matrix and rejected the pre-candidate file changes as
product drift. No staged qualification is inferred from that failure.
Native run 47293253141 used the earlier SDK edition conversion.
Local pinned clippy identified an existing cache-hit nested branch that Rust
2024 can express with a single let chain. The follow-up preserves the
compile trap cause and adds the configured fuel budget to its diagnostic.
The four Rust tests, clippy with warnings denied, and full CLI parity
and bounded-failure check pass on the follow-up.

Canonical Host callers can also set a smaller UTF-8 source budget and receive
size and budget diagnostics. The 16 MiB ceiling is enforced inside the selected
published compiler ABI. Removing the SDK check alone does not lift it. Node and
Deno qualified the exact ceiling, a configured smaller limit, rejection and
same-instance recovery.

Native matrix 47294023998 builds the compiler SDK at 4d070c3b. The downloaded
Apple ARM64 package passed strict verification and ran a 10,000-entry managed
collection. The subsequent Canonical Host wrapper and capacity-test changes
consume no Native build or download-test inputs.

Native run 47294023998 completed successfully. All six builds and all six
downloaded-consumer jobs passed. The six platform packages were independently
read back and checked against their manifests and compiler digest. The
discovery-hint regression passed on Node, Bun and Deno with the exact existing
Search Wasm. Formal LibSearch qualification still requires a newly bound
release index and successor candidate.

## v0.0.35 Memory-next intake

The release receiving branch is `work/WS-20261204-glue-lib-usability-v1`.
Build the Memory-next delivery in its own worktree. The browser package can
enter under `sdk/mcpgit-resident-memory-browser/<sdk-version>/` with the
Wasm and MJS files, the API entry point, file digests and distribution notices.
Register the SDK as its own release surface. Bind browser discovery to that
versioned delivery and keep the existing Core and Component routes intact.

The frozen `v0.0.34` and the receiving baseline have the same Git tree
`4b8fc1b33c0e535f7bbc7159e0448321710d4e2d` at
`current-libs/mcpgit-resident-memory/0.2.0`. Verify that tree at intake.

Intake needs a remote commit, the SDK manifest and file digests, and a browser
receipt for Git archive creation, restore into a fresh instance, and readback.
The release check will verify the packaged SDK files and a LibSearch hit for
the browser delivery in the bound product index. Hold the candidate freeze
until the final upstream merge commit can be read back and included alongside
the receiving branch changes.

WAsmC v0.0.35 is formally published and selected by default. See
publication/publication.json for anonymous asset, installation and SDK readback.
