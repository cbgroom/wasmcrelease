# Portable compiler size and gzip delivery

The prepared candidate takes the exact v0.0.33 Wasm as input and uses the
pinned Binaryen 126 -Oz with standard Wasm 2.0 features. Preparation writes
the raw optimized module, a gzip copy and a receipt. The two bytesets were
reproduced, and decompression returned the exact optimized Wasm. Negative
controls covered the input pin and an occupied output directory.

Node, Bun and Deno passed gzip negotiation and identity using the public
SDK, with five byte-identical ordinary compilation fixtures per engine.
Node and Deno each passed 252 Canonical Host fixture requests. Bun
reproduced the exact compiler frames. Node also re-merged the exact App
with Binaryen and passed its behavior check. All tested source and
product inputs outside the compiler transport were retained.

The public v0.0.33 jsDelivr Wasm route already serves negotiated gzip.
GitHub Raw and the release asset served identity in the probe. Future
draft asset assembly includes the prepared .wasm.gz with its own checksum.

See qualification.json for the exact receipts. This workstream delivers
the tested compiler input and tooling. Whole-product promotion requires
normal carrier, Runtime, Native, consumer and final release gates.

The requested formal successor is v0.0.34. Admit the optimized compiler
across all carriers and submit the raw and gzip assets under the same
product manifest. Regenerate exact compiler and Runtime receipts, then
run Native, consumer, LibSearch, and the final independently reviewed
two-model rehearsal before publication and anonymous readback.

The Dev artifact download and gzip SDK replay passed. The pinned development,
product candidate, and public workflow identities are recorded in task.json
and dev-verification.json. Read the actual public results before promoting
the same immutable product set.

WAsmC v0.0.34 is formally published and selected by default. The release
rehearsal tag, full CI, exact-tree independent review, gzip and anonymous
install readback are recorded in the release channels and publication/.
