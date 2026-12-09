# Resident Browser SDK 0.3.0

Source revision `4881fde036f6d47ab4063bd785a672bdb6d23a85` passed MCPGit
Full. Rust target `wasm32-wasip2` was built with locked inputs, remapped
paths and a rebuilt standard library before stripping the Component and
bundling it with jco and esbuild. The public Component WIT has the original
exports and the additional `open-packed` constructor. The prior constructor,
packed constructor, publication and malformed input were exercised against
the final deliverable. The exact browser package also passed Chrome Git
backup/restore, OPFS owner controls, and both million-row crash regressions.

The distribution is the versioned SDK archive and browser directory. The
Browser SDK's own [search index](../../../libs/mcpgit-resident-memory/browser-index.json)
uses the compiled v0.0.37 LibSearch engine. The v0.0.37 product catalog,
compiler and default delivery route stay at their immutable release.

- SDK manifest SHA256 `e5b375134d83c717a97d1e0ba58a65551208faa338e8148c9f707e848da055cf`
- Browser search index SHA256 `087ff56c50e78b47e0a8c793913bb25ca124cf72aebb9e995397be3fe9e6f082`
- Catalog SHA256 `7a8e43764ed6fd7ea956aa4e8e2921d99f46da19c9112baf827b5f34361dc655`

Run `node scripts/test-resident-browser-sdk-index.mjs` to validate the
new route and both projection Worker artifacts. GitHub and jsDelivr
readback must be performed from the immutable Browser SDK tag.
