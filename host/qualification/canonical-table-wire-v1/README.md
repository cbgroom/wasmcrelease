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
