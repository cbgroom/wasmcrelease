# WAsmC v0.0.33: wasmc-crypto catalog admission

Task state: started, pre-candidate. No v0.0.33 identity, tag, channel or
release exists. Base: v0.0.32 (tag commit b83f5804, published 2026-11-30,
GitHub Latest, prod channel 0.0.32, product set 311d0ca1...) and origin/main
0bf94c98, which also records the standalone wasmc-crypto-v0.0.1 release.

Scope: admit wasmc-crypto into the default catalog, registry and LibSearch
index and make it callable from ordinary WAsmC source through the canonical
Host SDK. Keep the v0.0.32 compiler (4612b1a7, Source f5596196), CoreLib,
Host ABI and every other Root byte-identical. Do not touch LRIGIT Core,
production routes or any Push service; all key material is synthetic.

## Findings so far

- Ordinary source cannot bind the owned list payload of
  result<list<u8>, crypto-error> ("aggregate sum match arms require identical
  scalar results"); scalar result payloads (bool) and list.len() work. So the
  14 list-returning 0.0.1 functions are not callable from ordinary source.
  See qualification/ordinary-source-capability.json.
- Instead of a compiler change, wasmc-crypto 0.0.2 keeps all 16 0.0.1
  functions and their implementation and adds one -or form per list-returning
  function (exact caller fallback on any error), aes-gcm-authenticate, and
  bytes-concat/bytes-slice-or/bytes-equal/frame-field-or/frame-u32-or/
  frame-append for multi-input requests. 37 APIs, Core imports 0. Two cold
  builds with the admitted 05696756 Lib producer give an identical 18-file
  Root: qualification/crypto-002-root.json.
- One ordinary source (19 routes) exercises all 16 base functions plus the
  helpers, and composes the complete RFC 8291 section 5 message body from
  ECDH/HKDF/AES-GCM primitives. Compiled with the public source-free compiler
  through current/canonical-host.mjs and statically merged with Binaryen 126
  and the product CoreLib, the App has exactly 13 mcpgit:http/v1 imports and
  passes 554 requests on one instance (pending counters zero) on Node 26.12.1
  and Deno 2.9.4: RFC 8291 body byte-exact, RFC 8292 example JWT verified,
  RFC 4231/5869/6979 and FIPS 180-4 answers, tamper/invalid-key rejections.
  Bun 1.3.14 rejects multi-memory Apps, the same limitation as the published
  Text App. See qualification/ordinary-app-qualification.json.

## Baseline defect: validate-lib-refresh-v2-source

On v0.0.32 and main this maintainer check rejects the source-free
wasmc-json/wasmc-text projections (two files instead of four) and, for
wasmc-text, a dependency (memchr) that the public rust-policy projection
does not declare. Both reflect private producer custody since 774c8b21. A
projection-acceptance patch was prototyped and reverted: accepting it would
also require dropping or guessing the dependency check, and the release
critical path says to retain such a generic-check rejection and diagnose the
variant mismatch. v0.0.32 shipped under the same rule. It stays a recorded,
unrelaxed failure.

## Candidate

The additive catalog (d30b4a68, 44 Roots, 326 API routes, 370 entries) and
the ordinary-source consumer test are committed. The compiler and its
carriers are byte-identical to v0.0.32; version-bound profiles, admissions,
the Std fixture and build custody moved to 0.0.33, and the source-free
compiler qualification was re-run (30 runs, Node/Bun/Deno, 6 rejections).
The v0.0.33 candidate reopens the v0.0.32 tag, requires all retained public
Lib inputs byte-identical and verifies the overlay:
channels/candidates/0.0.33.json sha256 d4feaa4eb39f4ea36643d2dc3eadfa5d7c407f141e669eca58a03bf1f973927e, product set fd42358ca408d6e36e74d38a332ba59eed10c6cfd6a85503dc0c748aac09055f.

Local CI families on the frozen tree: candidate 20/20, compatibility 4/4.
Integrity: validate-maintainer.sh fails on the recorded baseline defect
(identical on the v0.0.32 tag); the fresh-agent score is 95 only because
SHA256SUMS is refreshed at the prod rehearsal, as for v0.0.32.

Stage projections are in candidate view. The stale candidate digests in the
copyable verify commands (inherited from v0.0.31) now name the real candidate.

## Published

v0.0.33 is the formal Latest: tag object d8aabb7c -> 2678ca5a (main),
release 463982321, 20 assets matched before publishing and read back
anonymously (19/19 digests, 6/6 Native). Path: dev.1 (failed only the
LibSearch Rust pins, not relabeled) -> dev.2 -> main.1 (consumer
46514714041, LibSearch 46514722991, Native 46509297607) -> prod rehearsal
2678ca5a with an accepted Pi controlled pair and independent review. No
macOS runner recovery was needed. Receipts are in publication/.

Open: validate-maintainer.sh still rejects the wasmc-json/wasmc-text
source-free projections (baseline, identical on v0.0.32), not relaxed.
