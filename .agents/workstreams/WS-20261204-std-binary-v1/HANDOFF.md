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

## Installed control and existing WIT window

The unmodified v0.0.35 releases resolve and anonymously install Std 1.5.2
from the exact package-authority commit. All 26 files verified. The
downloaded Std Core and typed resource plan compile and run
`bytes::new`, `bytes::push`, and `bytes::len` using the pinned current CoreLib.
The unconfigured portable auto entry rejects the resource at source parsing.
The normal installed path is the positive control for the selected package plan.

`probe-wit-fastabi.mjs ROOT_1_6_0 INSTALLED_ROOT_1_5_2` uses published
compiler bytes, candidate WIT and candidate Core. The selected WIT window
compiles ordinary `bytes::from_list` and passes 3 bytes, 1 MiB and 2 MiB to
the Rust Core. The compiled caller traps at 2 MiB plus one byte before the
call enters Std, then succeeds on retry. The emitted memory is fixed at
32 pages. Node and Deno produced identical receipts. This selected probe
carries no package admission or default selection.

The exact `byte-error` enum causes checked byte-result and checked unit
adapters to reject a plan without an owned error transport. Supplying
that transport also rejects because the WIT error does not have string
payloads. A probe-only payload variant reaches a separate check:
`result<u64, byte-error>` does not match the available signed-i64 adapter.
The equivalent signed control compiles. The enum and original signedness
remain intact in Std. The current checked-owner Root SDK also checks that
the original logical narrow types survive and rejects s16/u16 in this
projection. The existing typed-resource plan does not carry guest-memory
transport, while the Canonical value route rejects resource arguments.

The Rust 2024 test in `native-component-probe.rs` uses only the candidate's
generated `wasmc-std-component` crate and Wasmtime 49.0.0. It took an 8 MiB
input, verified an 8 MiB copied result and grew the buffer to 16 MiB plus
three bytes. It exercised signed and unsigned 16-, 32- and 64-bit values
in both byte orders, rejected an out-of-range overwrite atomically and
dropped the resource. To repeat, use the probe as a Cargo binary with
edition 2024, a local path dependency on the candidate's `bindings/rust`,
and pass that candidate's `component.wasm` as its sole argument.

The next release step requires a complete installed binding that preserves
the resource, enum and integer widths and uses range transport without a
Std-owned capacity. Neither the tested window nor the existing Root plan
can supply that contract with the current compiler bytes. Do not cut a
candidate or promote a Component-only Root as the default. Keep the
formal v0.0.35 and Std 1.5.2 identities pinned until an installed successor
passes all three execution profiles.

## Bulk allocation under the runtime memory budget

The previous candidate returned allocation errors for a growth of eight bytes
and an append of two bytes to an 8 MiB buffer under a 14 MiB linear-memory
budget. Appending a WIT byte list of 8 MiB to an empty buffer also failed.
The first two cases hit the optional amortized reservation. The third case
attempted to copy the incoming Rust vector into another allocation.

Std now retries a failed amortized reserve with Rust's exact reservation.
An empty destination takes ownership of an incoming vector when its own
capacity cannot fit it. Existing capacity remains usable for smaller appends.
The three historical failures and the successful post-fix checks are in
`qualification.json`. Both true over-budget resize and append errors
preserve existing contents and allow a smaller retry.

The updated Root passed producer reopen and matched an independent warm
repeat byte for byte. Its Core, JCO Component and generated Rust 2024
Component SDK passed the byte oracles, and the same Core passed the
explicit ordinary WAsmC fixture. Run the new focused oracle with
`node --wasm-max-mem-pages=224 scripts/test-std-binary-memory.mjs CORE_WASM COMPONENT_JS_BINDINGS`.
WIT, compiler and CoreLib identities are unchanged. Formal release still
requires the complete ordinary installed binding described above.

## Archive consumer qualification

The existing release notice generator captured original license notices from
the exact successful build lock and the pinned Rust 1.96.0 target-library
copyright. Every crate archive was checked against its lock checksum before
its files were read. The full lock includes flatbuffers without a shipped
notice file. The actual locked Std Wasm dependency tree excludes it. The
existing package helper attached the reviewed baseline LICENSE and eight
verbatim notice snapshots, pinning the license in the generated Rust SDK
manifest. Both Wasm artifacts retain the preceding candidate digests.

The resulting 18-file candidate archive is 206,178 bytes and contains
no Lib implementation source. Reopening its exact extracted inventory with
the producer passed. The same extracted files passed the direct Core tests,
Component tests through JCO and Rust 2024 Wasmtime, and the 14 MiB constrained
regression. A modified notice failed real producer verification.

An actual Std-only invocation of the current Refresh V2 tool was rejected
before any build because the existing wasmc-json projection carries WIT and
metadata only. The same invocation against an exact v0.0.35 checkout yields
the same failure. The dual-view package verifier also rejects this Std
candidate at the missing generated resource Core SDK. The Native Canonical
value build rejects the unpacked Std resource Core at the import-free
requirement. That profile cannot substitute for the ordinary resource path.
Neither failure was bypassed, and the formal product release remains open.

## Compatibility baseline for the generic WIT binding change

Use `node scripts/test-std-binary-legacy-compat.mjs V035_TREE INSTALLED_STD_152 COMPILER_WASM COMPILER_SHA256`
with the actual downloaded Std 1.5.2 Root. The runner compiles ordinary
`bytes::` and Base64 calls on the selected compiler, checks the seven old
Core imports, and executes all 256 byte values with the released CoreLib.
It also verifies the eight original Canonical Host checked-result modules
and the exact frame. The released compiler passed both checks on Node and
Deno. The published Canonical checked-result execution oracle passed 800
calls independently. A successor compiler has yet to run these checks.

The proposed binding extension must be explicitly versioned. Old WIT,
plan and Core lane definitions must continue to be selected by their
existing identities. A forward-compatibility check runs the successor
compiler with old installs. A back-version check ensures the existing
compiler cleanly rejects an unsupported new profile before installation.

The private Source check found overlapping path claims at the exact
remote String-root and resource SDK workstream tips in the receipt. The
older scoped record-call reassignment and v0.0.31 SDK integration applied
to their recorded ranges. This workstream requires an actor-bound
scope reduction or exact Source Integrator reassignment for the new
generic WIT binding changes. The test can be consumed independently of
that handoff.

## Paired candidate validation and producer readback

The private Source branches now carry the exact binary and binding changes:
`WS-20261205-std-core-transfer-v1` at `0e5dac18ec86123527972edba5925277c7d6925a`,
`WS-20261205-std-core-graph-v1` at `f68d6b7b3d3a9cd3d79c3368346717c68e570ba6`,
and `WS-20261205-std-wit-binding-v1` at `f9d5b605a71b477af835571821c2d1ae8a61d475`.
The compiler candidate replayed the released Std and Canonical Host tests
against original bytes. The local 333,073-byte three-consumer candidate,
SHA256 `4e90fb43d14b58e9febea1f46346d8671bd86c7e528c536b1b6d3452bd1de98c`,
ran from one verified unpack. The normal native and Web composition
builders emitted the same ordinary caller from its typed resource plan.
Direct Core and Component passed both endian modes, large payloads and
allocation-failure rollback and retry. The ordinary composition used an
explicit plan. Default catalog installation remains open.

The local production `wasmc lib build` reached Rust Core SDK generation
through the source-derived plan, then rejected operation 51 because its
two Core lanes require the existing caller-local ABI adapter to be wired
into the generated resource SDK. Preserve the exact error in the private
Source receipt. The source-free JSON inventory failure still applies to
the separate cohort refresh. Neither gate has been waived.

The public remote still reports main `2b52ca77cb3e10ca470cd952b5e077d37a037b0b`
and v0.0.35 tag `9130fce9caf7ea655cdaf6725be37b9b5c74d2a0`. Keep that
release immutable. After SDK claim resolution and producer acceptance,
qualify a fresh complete release candidate, including standard default
installation, before publication and independent official download.

## Installed Std entry and delivery staging

`scripts/installed-std.mjs` opens the exact selected Root from the installer
destination. It resolves the lock, checks the manifest, reads the manifest's
typed resource plan and verifies the Core artifact. It loads the CoreLib
companion by the digest in that plan. Ordinary code uses `bytes::` directly.
Each application gets a fresh Store shared by the Guest and Std. If a
successor changes the default CoreLib, retain each required previous
companion under `current/corelib/<sha256>.wasm` in the successor inventory.

The published Std 1.5.2 installation passed 512 ordinary calls per host on
Node, Bun and Deno with each of the released and candidate compilers. Both
produce the same legacy caller and Canonical Host frame. A corrupted plan
and a mismatched CoreLib were rejected before caller execution. In the
staged carrier with the successor CoreLib current, the old Root still
selected and ran the previous companion. With a local catalog fixture over
the verified three-consumer archive, the same loader exercised the
1.6.0 plan with 16,777,219 bytes, bounds failures and a retry after real
allocation failure under an 80 MiB runtime limit. The fixture has no
official catalog identity.

The release compressor reproduced the qualified 1,803,396-byte compiler
and generated a 671,218-byte gzip. Five loopback compile fixtures emitted
identical bytes via gzip and identity transport. The candidate CoreLib
carrier stage retains all 50 predecessor export signatures and adds five
byte-buffer functions. The checked staged artifacts have not entered the
public release input inventory.

The standard compiler updater replaced the staged sidecar and both
embedded carriers. The distribution classic copy matched the current
classic script. Node, Bun and Deno passed 45 frozen corpus compile outputs
and 576 existing managed calls across the three carriers. The Std 1.6.0
archive fixture also passed on the staged sidecar without a caller-supplied
compiler or provider.

A targeted Refresh V2 trial got past the published source-free JSON row
and reached a second failure, `unknown dependency: memchr`, in the shared
dependency policy. The trial runner changes were reverted. The original
cohort inventory failure and the new diagnostic are both preserved.

## Scoped Refresh V2 producer run

`scripts/prepare-std-refresh-project.mjs REPO BASELINE LOCK LOCK_SHA256 OUT`
uses the immutable v0.0.35 product as the retention baseline and checks
1,031 unchanged files in the release tree. It emits a private Std-only
Refresh V2 project from the current public authoring inputs and usual
generator. The project uses Rust 2024, the selected Std dependency policy
and the exact scoped lock stored here as `std-160.Cargo.lock`.

The lock retains all 35 selected registry packages, with the original
versions and checksums from the previous artifact's build lock. Cargo
accepted the scoped lock with `metadata --offline --locked`. The first
isolated trial used `--update-lock` and selected five different registry
package versions. Use the pinned lock directly. The existing notice
generator verified all 35 cached crate archives against their checksums
and produced four verbatim notice snapshots. Both retained JSON byte drift
and a bad lock pin are rejected before creating the project.

The unmodified runner, using the pinned lock and exact Core assembly, now
reaches the real producer's SDK generation. It still rejects operation 51's
two return lanes, with the original build stderr bound in the receipt.
Resume with the generated Core SDK under the serial Source claim, then use
the resolved scoped inputs to generate a complete Root and bind it to a
successor catalog. Run the normal qualification and public readback on
the complete candidate.

## Std successor discovery index

`scripts/prepare-std-release-index.mjs BASELINE PROJECT OUTPUT` projects the
Std row from the scoped project's WIT through the normal index generator.
It preserves the other 43 v0.0.35 package records and binds the projected
Std provenance to its scoped Rust policy and Cargo lock. The 73 prior
public API signatures match. The projected row adds 19 byte API routes.

The published LibSearch Core opened the 389-entry preview and passed
snapshot, exact lookup and full pagination. Node, Bun and Deno produced
identical index bytes. Std is unbound in this preview and is excluded by a
bound-only query. A receipt for an unrelated successful refresh and a
changed `bytes#byte-at` return signature were rejected without output.

After the scoped producer succeeds, append `RUN_ROOT RECEIPT_SHA256
PRODUCER_SHA256` to bind the new index to that exact verified resource
Root through the existing Refresh V2 receipt verifier. Use that result
with the complete installed Std Root and verified release candidate.

## Installed Std catalog assembly

`scripts/prepare-std-install-catalog.mjs` takes the accepted scoped
refresh, independent producer and receipt pins, matching CoreLib, and
intended artifact commit. It links the validated discovery index to the
generated Std Root, verifies the two Rust 2024 SDK views and the typed
plan, and rereads the retained Roots and selected Std Root through the
normal package resolver before writing the v2 install lock. The staged
catalog carries a digest-addressed copy of the previous Std CoreLib.
Final admission and artifact-commit readback remain separate.

The physical-Root verifier reproduces the published 1.5.2 catalog row
from all 26 files and its exact CoreLib. The actual 1.6.0 archive's
Component-only Root, a wrong provider, and an unrelated successful
refresh are rejected. The complete successor assembly is pending the
generated Core SDK and a successful scoped refresh receipt.

## Public catalog verification

The Std replacement cohort now dispatches through the normal
`wasmc-lib.mjs search`, `wasmc-lib.mjs resolve` and pinned
`validate-libs.mjs --product` entrypoints. The verifier reopens the prior
catalog and index at their v0.0.35 pins, checks every retained Root and
authoring pin, verifies both generated Std SDKs against the selected
WIT, typed plan and CoreLib, and reruns the published LibSearch Core.
The assembly invokes the same verifier before emitting the staged lock.

The frozen v0.0.35 product passed verification, bound Std search and
resolution of all 26 Std files under the updated tools. In the new
cohort, all three public routes rejected the actual Component-only
Std 1.6.0 package staged as a negative fixture. Independently repinning
an altered retained row, changing a retained JSON artifact, or adding
an unlisted Root path also failed. No successful complete successor
closure is recorded.

## Formal candidate preflight

The normal `release-candidate.mjs create-current` now recognizes the Std
replacement cohort when supplied the frozen baseline, scoped project,
successful refresh run, canonical Source repository, and independent
catalog, refresh receipt and producer digests. It reopens the replacement
catalog, checks the retained v0.0.35 payload and previous JSON custody,
rebuilds the bound discovery index from the scoped receipt, and verifies
that the Std Core assembly used the stated Source revision integrated on
master. The candidate binds the exact receipt, producer, Root inventory
and artifact commit. Existing compiler and downstream release gates apply.

The validator reopened all 1,726 files of the original v0.0.35 candidate.
The new create path rejected the real Component-only Std 1.6.0 package
before candidate freeze. Incomplete flags and a wrong catalog pin were
rejected. The offline candidate Source receipt check rejected missing
custody and a changed producer SHA256. A complete Std successor candidate
still requires the successful dual-SDK refresh.

## Public CI routing

The candidate and integrity suites select a Std replacement's product
and declared-notice checks from the exact candidate catalog pin. They
also retain the optimized compiler gzip delivery check. Catalog
validation, licence policy and the route-closure/LibSearch example can
read the same candidate pin for the Std replacement cohort. Existing
published catalogs retain their fixed pins and checks.

The updated tools passed the frozen v0.0.35 product reopen, notice
reopen, full licence scan, route closure and actual LibSearch example.
The Std product and notice lanes rejected the real Component-only
package. Four routing fixtures exercised the legacy, JSON overlay,
derived JSON and Std replacement cases. Both Std CI families reject
candidate catalog drift. This verifies routing and failure handling;
a successful new full CI matrix remains pending.

## Compiler qualification and CoreLib identities

The successor managed-App qualification reads the default CoreLib pin
from the independently digested compiler manifest. The test verifies the
actual CoreLib used by sidecar ESM, embedded ESM and the classic carrier.
Historical qualification receipts keep their original provider checks.
The sealed Canonical Host string fixture binds the successor compiler
and keeps its historical CoreLib at the digest-addressed companion path
in that compiler manifest. This preserves the fixture's original provider
identity while the managed App exercises the default successor carrier.

On the staged source-free carriers, Node, Bun and Deno passed 2,304
managed calls with successor CoreLib SHA256
`7b343d7cafa41c74fd446cc4194953b239665de73c085a7dea92a29f4bd7d00d`.
The same compiler and frozen fixture provider passed Canonical Host
string compile checks on all three engines and 1,168 Guest calls on
Node and Deno. The manifest-binding controls reject a stale default
CoreLib digest, a missing manifest, and a mismatched manifest identity.
The rehearsal ran with temporary stage metadata and leaves the formal
compiler qualification receipt pending.

## Installed ordinary Std verification

The authenticated-catalog path in `scripts/validate-lib-install.mjs`
now runs an ordinary `bytes::` program against the exact Root reopened
from the installation destination. The runner resolves its plan and
provider from the installed manifest and the default tool carriers. It
contains no manual operation imports. The Node matrix also runs an
80 MiB runtime memory control on the same installed Root.

The real installer was exercised with a local transport fixture carrying
six pinned files from the verified 1.6.0 qualification archive. The
ordinary runner exercised 16,777,219 bytes, overlapping copy with
distinct bytes, all six signed and unsigned widths in both byte orders,
checked bounds errors and same-instance retry on Node, Bun and Deno.
The Node runtime control returned allocation failure and then succeeded
on a smaller retry. Ordinary control uses the `?` error path. A separate
probe of storing the fallible aggregate call directly was rejected by
the current compiler before execution. The ordinary retry proves
same-instance recovery; direct Core and Component oracles inspect the
contents of the live buffer after a failed mutation.

The same six-file installation also passed the direct Core and Component
oracles. Each exercised 16,777,219 input bytes, a 33,554,438-byte buffer
after append, 36 numeric cases, overlapping copy, and a checked bounds error.
At runtime memory budgets of 80 MiB (Core) and 14 MiB (Component), the
oracles checked every byte of the retained buffer after allocation failed.
They then grew that same buffer by three bytes and checked the old boundary
and appended bytes. The Component oracle used JCO 1.43.0 to transpile the
exact installed Component.

For formal successor readback, run
`node scripts/validate-lib-install.mjs github --component-jco JCO_CLI JCO_CLI_SHA256 --rustc RUSTC --rust-core-preparer PREPARER PREPARER_SHA256`,
then repeat against `jsdelivr`. Use a reviewed JCO installation and supply
its CLI entrypoint file and SHA256. Use the actual `rustc` binary from
`rustup which rustc` with the `wasm32-unknown-unknown` target. Build the
preparer from the admitted Source producer. It takes the installed Root's
canonical path, manifest SHA256, raw caller path and fresh output path.
The installed runner verifies the preparer's SHA256 before invoking it.
One installer
invocation supplies the ordinary, direct Core, Component and generated
Rust Core SDK checks, including the direct profile memory controls.
The six-file local fixture contains the executable Component and linked Core
with the typed plan. The formal installer still requires both generated SDK
views. The frozen v0.0.35 path continues to install all 26 Std files from
the public GitHub mirror and run the historic Base64 example.

The catalog and installer CI tests now select the same candidate catalog
authority as the live install. The Std 1.6.0 preview passed all 44 package
resolutions, 10 catalog negatives and 17 installer failures plus the existing
concurrency checks using its real 18-file Root. A changed cohort file and
a wrong candidate catalog digest were rejected. Formal installation still
rejected that preview before fetching because it lacks the generated Core SDK.
Std 1.5.2 passed the same offline tests on Node and Deno and its public Node
install on both GitHub and jsDelivr (26 verified files per mirror).

The public Base64 example now opens the successor's exact Core and CoreLib
from the typed plan through the same Std loader. The staged successor ran
256 rounds from the repository view on Node and from the actual local
installation on Node, Bun and Deno. Each run checked 1,024 explicit drops,
stable provider memory and invalid input rejection. Quickstart, Library-first
and release-surface checks now select the successor catalog and index
contract. The updated checks passed in a copy of the complete frozen
v0.0.35 product. On the mixed working branch, full quickstart resolution
still rejects the old catalog's pin for the edited Std authoring spec
(29,871 pinned bytes, 35,287 staged bytes). A complete successor product
must carry the new catalog, generated SDKs and refreshed public guidance.

## Installed generated Rust Core SDK validation

The install validation now compiles the installed, digest-checked Rust Core
SDK with Rust 2024. The caller must resolve every public operation listed
in the exact typed plan. It also executes Base64 against the installed Std
Core and its pinned CoreLib for 256 rounds, including invalid input.
An independent live install from each official mirror ran this check on
Std 1.5.2. All 73 API symbols resolved on both mirrors, and the two Rust
callers were byte-identical. An altered SDK file and the actual
Component-only 1.6.0 fixture were rejected before invoking Rust.

The 1.6.0 plan has 92 public routes. Six endian reads use two Core result
lanes. Four bulk routes require list input or a checked byte-list output,
and the endian writes include wide scalar inputs. The Source generator's
resource-set argument and result checks must cover those forms in addition
to connecting the existing return adapter. Its published output is needed
to execute the added operations through generated Rust. The Base64 caller
checks the prior valid behavior and does not qualify those added operations.

Additional ordinary-source probes rejected handling a fallible byte call
as a local Result or a direct match. Exported owned buffer arguments are
consumed by the call, so the existing ordinary fixture verifies retry on
the same App instance with a fresh local buffer. The direct Core and
Component controls verify the original buffer byte-for-byte before retry.

## Private Source graph integration

Canonical private Source master `39bcd4119d66523f6aefe07dcdf9ad0820c93b3c`
now carries the 92-operation resource graph producer. Git and the GitHub
branch API returned the exact merge, and the canonical policy audit accepted
742/742 commits with no unresolved rows. The merged tree regenerated the
same source graph and passed all 21 cases, including the 73-operation
installed predecessor control. This closes custody for the graph producer.

The Rust/CoreLib transfer is integrated at canonical private Source
`c3892116fea070ca055c3c8f837b383c27b3e937`. Its Stage artifacts passed
all 19 operations on Node and Deno and reproduced an atomic allocation
failure with successful retry. Git and the GitHub branch API agreed.
The canonical policy audit accepted 743/743 commits with no unresolved
rows. WIT binding Source `f6694c34e839bd463e43836de78291496132d128` now
inherits both merges with the previously qualified compiler source intact.
The installed ordinary candidate still passed 16,777,219 bytes and 36
endian cases. Production SDK generation still depends on the retained
exclusive Source claim.

## Runtime carrier rehearsal

The staged Runtime still used the v0.0.35 compiler. The qualification
runner now takes an exact carrier commit and independently pinned
compiler SHA256. A rehearsal option replaces the compiler in a disposable
Runtime subset using the existing package metadata. It executes 15 steps
on Node, Bun and Deno from one source-free archive, including the integer
and if-branch examples. No release metadata is written.

## Complete dual-SDK Std installation rehearsal

The private, scoped Lib refresh generated a complete Std 1.6.0 Root with
both Rust SDK views and the original 92 WIT operations. The Root manifest
SHA256 is `64960def881266b1506b1aebe8c8f7719994fe566cbb300f6ada26d47bc66af9`.
The refreshed Root's Core and Component differ from the earlier provisional
six-file fixture. The real installer verified all 17 files from a local
immutable Git fixture, with public admission false.

Ordinary WAsmC and generated Rust on Node, Deno, and Bun, plus direct Core
and Component, passed the 16,777,219-byte and endian checks from this same
installation. Direct Core and Component verified byte-for-byte preservation
and same-buffer retry after real allocation failure at 80 MiB and 14 MiB
runtime budgets. The Rust probe also injected staging allocation failure
and checked temporary ownership cleanup and retry. The no-allocator
Rust Base64 test resolved all 92 public symbols and passed 256 rounds.

The raw Core verifier registers the existing packed byte element through
the exact CoreLib. The final producer removes the earlier preview-only
Std element-type export. The checked-in work-branch surface validator
still binds v0.0.35 catalog source pins to successor Std source files
until the catalog and release projection are staged together. The
private Source claims and formal publication remain open.

The successor's release inputs now pin the Rust bulk consumer fixture.
The installed Rust gate retains the no-allocator Base64 control and also
compiles and adapts that fixture against the installed SDK. It verifies
16,777,219 input bytes, both byte orders, bounds and staged allocation
failure, temporary list cleanup, and retry. The gate passed from the
same local Git transport installation. Missing and changed preparer pins
were rejected. The frozen v0.0.35 path continues to use the original
Base64 gate without a preparer.

The local candidate passed the independent product catalog check and
the public search and resolve commands. Search found all 92 bound Std
API routes, and resolve returned the same 17-file Root. Release preflight
rejected the actual unintegrated assembly Source revision. Substituting
canonical master also failed because it disagreed with the measured
producer input. See `release-preflight-rehearsal.json`. Use the admitted
Source revision and a real refresh to produce the formal candidate.

The 1,803,396-byte successor compiler passed all 15 steps on each of two
byte-identical archive builds. The Runtime archive SHA256 is
`e32b83e2dafe6ab03bf87383039be29bfeb1dbc406900c04e07bf244a99fb5e4`.
The original v0.0.35 carrier independently passed the same checks.
The wrong compiler digest was rejected before executing any Host.
After the full package candidate exists, run the exact public carrier
commit without the rehearsal compiler argument to bind final Host receipts.

## Authorized Source and exact public successor candidate

Canonical Source `c71f525478ba2c02bf3b743bb0088826d2f046be` integrates the
ordinary WIT bindings and generated Rust Core SDK. The mainline policy
accepted 744 commits. The original holders and workspace changes were
retained. A fresh scoped package run recovered the same 17-file Root
from the integrated producer, and its manifests were read independently
from GitHub and jsDelivr. Both mirrors exercised ordinary WAsmC, Core,
Component, and the generated Rust 2024 SDK. The exact compiler ran the
30-command cohort, and the optimized bytes passed gzip and identity
serving. `authorized-source-candidate.json` records the immutable Root,
compiler, installation and product pins. The remaining release path is
public consumer and native qualification, exact Runtime evidence, then
the final production rehearsal and its independent live Pi review.

Public verification of the first development carrier found the predecessor
compiler and CoreLib pins in the Native SDK and the predecessor-only selector
in the LibSearch glue oracle. The original hosted runs and failure logs remain
identified in the evidence record. The successor candidate corrects those
pins and independently replays the browser SDK search on the replaced Std
catalog, with the original browser package and manifest intact. The original
development tag remains immutable. Qualify this replacement candidate before
selecting a main stage.

## v0.0.36 production publication and independent consumer readback

The formal v0.0.36 GitHub release is Latest and the default package index
selects it. The exact publication tag is `9741c857900ae314a2e42899615a7d51d3d8bfeb`.
The controlled two-model gate passed 12 cases on its exact tree. The
publication record binds 23 anonymous downloads, the six verified Native
consumer archives, the separately downloaded macOS arm64 CLI execution,
Wasm and gzip CDN responses, and complete fresh Std installations from
GitHub and jsDelivr. Ordinary WAsmC, direct Core and Component, and the
Rust 2024 Core SDK used the same Std 1.6.0 package at both mirrors. Both
published consumers verified allocation failure and retry. The preceding
v0.0.35 tag and resident memory SDK trees were read back independently.
