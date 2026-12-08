# WAsmC v0.0.37 LibSearch refresh

Task state: started

Base public main ea70c8880b7e5878692f52a5a35b7fbefb24d3c0.
The previous formal release is v0.0.36 at 9741c857900ae314a2e42899615a7d51d3d8bfeb.

Upgrade the release-selected Memory-next browser route to the published SDK 0.2.0
and make the unified delivery manifest available through default LibSearch.
Retain existing compiled LibSearch, compiler and Lib Root bytes. Keep prior tags
and public release pointers intact until the new product passes admission.

Stage order is local discovery and digest controls, development candidate and
consumer qualification, main prerelease, production rehearsal and independent
live Pi qualification, then formal assets and anonymous verification.

The discovery test passed with the published Browser SDK manifest
e9c32349241e89fd6aaddf5de371bfc73327839adcdf1e5297578c8d062a772b.
It exercises the retained real LibSearch engine, default Browser lookup,
the three delivery kinds, the unchanged Core/Component result, pagination,
and manifest, payload and delivery-index tampering.

This checkpoint is discovery source. Its v0.0.36 channels describe the
predecessor and it has no v0.0.37 product candidate, promotion or publication.

## Candidate qualification

The v0.0.37 manifest uses the published v0.0.36 candidate as its retained
producer receipt. Its validator compares the complete catalog apart from
the release version and verifies the retained Root, input, and binary hashes.

Node, Bun, and Deno passed 30 source-free compiler checks and seven negative
controls. During rehearsal the successor Std fixture and the checked-profile
digest needed version-specific projections. A second preflight reached the
negative controls and found the predecessor qualification still in the
disposable archive. The passing run used the intended clean archive.

A source-free Runtime test of carrier c61783fe1cc7e832612a2b7653fce23bc4277aef
passed 15 actual steps across the same three hosts. The archive SHA256 was
d815a33684e512b90f634013324772ef128c2b9ec11fb1dda72e67163d284f63. Runtime
carrier inputs retain those exact bytes in the successor. The three
public receipts omit the local machine hostname.

The first local candidate job found two integration regressions in the test
harness. The routing fixture lacked release-surfaces metadata and the teaching
smoke expected two commands in its first shell block. CI now selects the
Browser smoke from the candidate closure, and the two new package commands
have their own example. Both regression checks pass.
The retained Std Root installed and executed from both GitHub and jsDelivr.

## Development prerelease

Frozen product commit 3c263b2d48da08d702f11a343c37d336523f37d4, product set
003cfff8eacf55a0aa6ba7c83e6b7bf72ed5849ad1084186b4ea849bd7418f59.
Public v0.0.37-dev.1 dereferences to 3c06e560b5a321decfda5596df91fb6f12c42deb.
The anonymous Release asset matches the local candidate SHA256. jsDelivr
returned the correct delivery index, SDK manifest, ESM, Component and Git
reader bytes. All 21 local candidate checks passed.

- LibSearch portable equivalence 48020943030 passed all 11 jobs.
- Normal source-free qualification 48020942944 has 19 passing jobs. Job
  147321600477 (macOS, Node, GitHub mirror) awaited a runner at 08:49 UTC.
- The six retained Native archives match v0.0.36. The downloaded arm64 macOS
  package passed actual portable, Native and managed execution checks.
- The Browser SDK archive is byte-identical to the published standalone
  0.2.0 asset and matches all 15 files in the release root.

Formal promotion awaits the remaining consumer result and exact production
rehearsal with both live Pi models and independent review. GitHub Latest
remains v0.0.36.

## Production publication

The macOS job was cancelled before runner assignment. The job-level rerun
used the same development commit and both public workflow aggregates passed.
The first Pi cohort recorded a GLM identity-reporting failure. A complete
same-tree retry and independent review passed both models and all six cases.
The production tag is v0.0.37 at 8cbeefcb730b005aa153c68bc4f1a7ea22936cf5.

GitHub Latest and the default package index both point to 0.0.37. All 23
official assets were anonymously downloaded and verified. Both installation
mirrors and the official arm64 macOS Native package executed successfully.
The tagged jsDelivr SDK manifest route returned its 50 MB size-limit response.
The exact-commit SDK routes and the GitHub Raw manifest were verified.
