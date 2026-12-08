# Memory-next Browser SDK 0.2.0

This workstream contains the standalone Browser SDK publication candidate.
The tag is `memory-next-browser-v0.2.0`. It is independent of the WAsmC
product release and does not change the default platform product or any
older tag.

The producer is `e22aaac1648f5ba89b40a3eaed0d80a611f8f324`. The WIT and
Component bytes are identical to the Browser SDK 0.1.0; the new ESM adds
host-issued ports, resumable changes, atomic patches and persistent indexes.
The published notices are reused for the unchanged component and toolchain.

Run `node scripts/test-memory-browser-sdk.mjs` to validate all package hashes,
the exact WIT route and LibSearch discovery. Browser evidence in the
manifest covers real Chrome ownership and patch tests on both backends and
Git backup, incremental restore and divergent-input rejection.

Upload an archive of only the versioned SDK directory with its manifest and
checksums. Verify the tag, independent asset bytes and unchanged platform
Latest, then consume the exact public package in MCPGit and WebOS.
