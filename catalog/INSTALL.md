# Complete pinned current Root installation

Read [the exact current catalog](README.md). Resolve the selected Root using
its independent catalog, manifest and Root inventory pins. The following lock
is bound to Std 1.6.0 at public artifact commit
`b5947e068f4457675deb3efd1c39aeb230a9048b`:

```sh
wasmc_install_demo=$(mktemp -d)
node scripts/wasmc-lib.mjs resolve wasmc-std 1.6.0 --catalog-sha256 cb30b31f7660c4e5d680d1c593229993bb56b83506f135e373248ff6e24e0874 --manifest-sha256 64960def881266b1506b1aebe8c8f7719994fe566cbb300f6ada26d47bc66af9 --root-inventory-sha256 8803c67cd9fc1816cd96e01f59b001b4d93555ebeb05e18a1998a5a457913146 > "$wasmc_install_demo/lock.json"
node scripts/wasmc-lib.mjs install "$wasmc_install_demo/lock.json" "$wasmc_install_demo/lib" --catalog-sha256 cb30b31f7660c4e5d680d1c593229993bb56b83506f135e373248ff6e24e0874 --lock-sha256 4888b637bc11058e45eccb7dd14f511c797dfa5a49dc08079caac0434119d112 --mirror github
node examples/base64/run.mjs --installed "$wasmc_install_demo/lib"
```

The approved lock digest binds the exact pretty-printed resolver output and
newline. Changed formatting requires independent review of the new bytes.
Choose `--mirror jsdelivr` explicitly when desired. There is no mirror fallback,
mutable URL or custom endpoint. Every Root file is checked before exclusive
publication; an occupied destination is rejected, including an empty directory.
The installer publishes a symlink to its retained complete staging directory.

The selected package is under `current-libs/wasmc-std/1.6.0` inside the destination.
It includes WIT, Core/Component artifacts, generated SDKs, metadata, LICENSE and
original dependency notices. The independent CoreLib (ABI 4.9.0) companion remains in
the verified tooling/product at `current/lib_core.wasm`; it is not part of this
single-Root install. The Base64 oracle reads the installed Root and verifies its
complete inventory before executing against that separately pinned Provider.

Installation grants no effect permission or engine admission. Core, Component,
native-source and physical-device evidence stay separate.
