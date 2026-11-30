# Canonical Host transaction wire package

The [scoped GitHub prerelease](https://github.com/cbgroom/wasmcrelease/releases/tag/canonical-table-wire-v1)
distributes the portable compiler that emits complete cold-export counts for
`table.transact`. Download the attachment and verify its SHA-256 using
[download.json](download.json). The [bundle manifest](bundle-manifest.json)
pins the compiler, its private Source integration, the base release and each
profile's dependencies. The archive contains the public fixture, receipts,
replay scripts and notices.

Use `checked-results-v2` with the existing checked reads. Select
`table-transact` for the two-row write and bind the application source hash.
The same compiler accepts both profiles separately. The activation,
prepared transfer and cold producer hash belong to the selected profile.
The download is qualified through the unchanged MCPGit signature checks and
an isolated Host fixture. v0.0.31 remains the default WAsmC release.

The archive also has a [commit-pinnable Git copy](wasmc-canonical-table-wire-v1.tar.gz).
The [publication receipt](publication.json) records verification of the
anonymous release download and replay through the existing Host checks.

## Transaction preparation receipt

[table-transact-merge-assets.json](table-transact-merge-assets.json) is the
original producer receipt for the prepared transfer used by the v0.0.31
`canonical-host-v031` checked-chunk transaction fixture. Its SHA-256 is
`b7e2e3454c0f185f0d503a444f437a7617a954b9aeeff668c0efcaa625bff0e5`.
The two prepared files were compared byte for byte with the frozen release
files. The producer's `transfer.rs`, raw transfer, Root and Host binding
digests matched the receipt and the release pins.

Use the receipt's `recipe_sha256` in the native seal. It hashes the compact
producer serialization of the `recipe` object and is distinct from the file
SHA-256 above. The recorded raw-cold limit describes this historical
preparation run. The [frozen checked-chunk inventory](https://github.com/cbgroom/wasmcrelease/blob/d4e5eed30ca2cf60250aaf0b61eb8bf6481c34b0/examples/current/canonical-host-v031/checked-chunk-profile.json)
pins the prepared transfer and Lib alongside the complete Root/Host tuple.
