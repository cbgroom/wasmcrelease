# Exact current Lib selection

The v0.0.36 current catalog is `libs-current-v2.json`, schema
`wasmc.public-lib-catalog/v2`. Its independently reviewed SHA256 is
`cb30b31f7660c4e5d680d1c593229993bb56b83506f135e373248ff6e24e0874`. It binds 44 complete current Roots and their 345 WIT API routes, forming 389 index entries.
The package artifact authority is immutable public commit
`b5947e068f4457675deb3efd1c39aeb230a9048b`.

```sh
node scripts/wasmc-lib.mjs search "base64 decode" --catalog-sha256 cb30b31f7660c4e5d680d1c593229993bb56b83506f135e373248ff6e24e0874 --limit 8
node scripts/wasmc-lib.mjs resolve wasmc-std 1.6.0 --catalog-sha256 cb30b31f7660c4e5d680d1c593229993bb56b83506f135e373248ff6e24e0874 --manifest-sha256 64960def881266b1506b1aebe8c8f7719994fe566cbb300f6ada26d47bc66af9 --root-inventory-sha256 8803c67cd9fc1816cd96e01f59b001b4d93555ebeb05e18a1998a5a457913146
```

Search executes the compiled Core implementation. The JSON overlay response uses
`result.tag` and `result.value`. Hits contain package_id, version, profile,
source_path, wit_route and delivery pins. Read the selected row's Root, then
its pinned Skill, WIT, manifest and declared SDK views.

`resolve` emits an exact `wasmc.public-lib-lock/v2` only after verifying the
catalog, manifest and complete Root inventory. It performs no semver selection
and grants neither engine admission nor Host authority. [Install](INSTALL.md)
with a separately approved lock digest and explicit mirror. Seventeen native-source
Roots remain source-only. Their bytes can be installed without establishing
Native execution or device acceptance. Older catalogs belong to their exact
immutable artifacts and are not the default current tooling route.
