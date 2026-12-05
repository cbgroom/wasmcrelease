import assert from 'node:assert/strict';
import { checkedCurrentCatalog, hash, pinnedCurrentCatalog, resolveCurrentPackage } from './current-lib-release-v3.mjs';
import { CurrentSearchCaller, currentIndexEntries } from './current-lib-search-v3.mjs';
import { verifyCurrentResourcePlan } from './current-resource-plan-v1.mjs';
import { selectedWitRoutes, witModel } from './current-wit-routes-v3.mjs';

export const stdReplacementSchema = 'wasmc.std-replacement-overlay-cohort/v1';
export const priorStdProviderSha = '8231aba425ef1bb0aa07a760ff4c77917e247382ef73a41408db6b6b1cb40b1e';
export const stdReplacementPaths = Object.freeze({
  cohort: 'admission/std-replacement-cohort-v1.json',
  priorCatalog: 'admission/std-predecessor-catalog-v035.json',
  priorIndex: 'admission/std-predecessor-index-v035.json',
  priorProvider: 'current/corelib/' + priorStdProviderSha + '.wasm',
});

const std = 'wasmc-std';
const sorted = items => [...items].sort();
const payload = (pin, read) => {
  const contents = read(pin.path);
  assert.ok(contents instanceof Uint8Array, 'missing file: ' + pin.path);
  if (pin.bytes !== undefined) assert.equal(contents.length, pin.bytes, 'wrong file length: ' + pin.path);
  assert.equal(hash(contents), pin.sha256, 'wrong file digest: ' + pin.path);
  return contents;
};
const descriptor = ({ path, bytes, sha256 }) => ({ path, bytes, sha256 });

export function pinnedStdCandidateCatalog(bytes, read) {
  const { version } = JSON.parse(bytes);
  assert.match(version, /^0\.0\.(?:3[6-9]|[4-9][0-9]|[1-9][0-9]{2,})$/);
  const path = 'channels/candidates/' + version + '.json';
  const candidate = JSON.parse(read(path));
  assert.equal(candidate.schema, 'wasmc.release-product-candidate/v3');
  assert.equal(candidate.version, version);
  assert.equal(candidate.current_catalog?.path, 'catalog/libs-current-v2.json');
  const sha256 = candidate.current_catalog.sha256;
  return { catalog: checkedCurrentCatalog(bytes, sha256), sha256, path };
}

export function pinnedStdInstallCatalog(bytes, read) {
  const { cohort } = JSON.parse(bytes);
  if (cohort.path !== stdReplacementPaths.cohort) {
    return { ...pinnedCurrentCatalog(bytes), replacingStd: false };
  }
  const selected = pinnedStdCandidateCatalog(bytes, read);
  assert.equal(JSON.parse(payload(selected.catalog.cohort, read)).schema, stdReplacementSchema);
  return { ...selected, replacingStd: true };
}

export function verifyStdRootBinding({ manifest, read, providerBytes, licenseBytes }) {
  assert.equal(manifest.schema, 'wasmc.lib/v2');
  assert.deepEqual(Object.keys(manifest.bindings).sort(), ['rust_component', 'rust_core']);
  const { rust_core: core, rust_component: component } = manifest.bindings;
  assert.equal(core.schema, 'wasmc.lib-rust-core-sdk/v0');
  assert.equal(component.schema, 'wasmc.lib-rust-component-sdk/v0');
  payload(manifest.component, read);
  const result = verifyCurrentResourcePlan({
    manifest,
    coreBytes: payload(manifest.artifact, read),
    planBytes: payload(manifest.typed_resource_plan, read),
    witBytes: payload(manifest.wit, read),
    abi: JSON.parse(payload(manifest.core_abi, read)),
    providerBytes,
  });
  assert.equal(component.component_sha256, manifest.component.sha256);
  for (const binding of [core, component]) {
    assert.equal(binding.functions, result.routes);
    assert.equal(binding.artifact_sha256, manifest.artifact.sha256);
    assert.equal(binding.wit_sha256, manifest.wit.sha256);
    const cargo = Buffer.from(payload(binding.cargo_toml, read)).toString('utf8');
    assert.match(cargo, /^edition\s*=\s*"2024"\s*$/m, 'generated Std SDK must use Rust 2024');
    assert.match(cargo, /^license-file\s*=\s*"\.\.\/\.\.\/LICENSE"\s*$/m);
    assert.doesNotMatch(cargo, /^license\s*=/m);
    payload(binding.source, read);
  }
  assert.equal(manifest.license.schema, 'wasmc.lib-license/v1');
  assert.deepEqual(manifest.license.files[0], {
    path: 'LICENSE', bytes: licenseBytes.length, sha256: hash(licenseBytes),
  }, 'Std release license must match the product');
  for (const pin of manifest.license.files) payload(pin, read);
  return result;
}

function openStdReplacement(bytes, sha, read, productPaths) {
  const catalog = checkedCurrentCatalog(bytes, sha);
  assert.match(catalog.version, /^0\.0\.(?:3[6-9]|[4-9][0-9]|[1-9][0-9]{2,})$/);
  assert.equal(catalog.cohort.path, stdReplacementPaths.cohort);
  const cohort = JSON.parse(payload(catalog.cohort, read));
  assert.deepEqual(Object.keys(cohort).sort(), ['predecessor_catalog_sha256', 'public_admission', 'replaced', 'schema']);
  assert.equal(cohort.schema, stdReplacementSchema);
  assert.equal(cohort.public_admission, false);

  const { catalog: prior, sha256: priorSha } = pinnedCurrentCatalog(read(stdReplacementPaths.priorCatalog));
  assert.equal(prior.version, '0.0.35');
  assert.equal(cohort.predecessor_catalog_sha256, priorSha);
  const priorIndex = JSON.parse(payload({ ...prior.index, path: stdReplacementPaths.priorIndex }, read));
  assert.deepEqual(catalog.registry, prior.registry);
  payload(catalog.registry, read);
  const retained = rows => rows.filter(row => row.id !== std);
  assert.deepEqual(retained(catalog.packages), retained(prior.packages), 'retained package rows');
  assert.deepEqual(sorted(productPaths), sorted(catalog.packages.flatMap(row => row.files.map(file => file.path))),
    'complete current Root inventory');
  for (const row of catalog.packages) {
    resolveCurrentPackage(bytes, sha, row, read);
    for (const file of Object.values(row.source)) payload(file, read);
  }

  const row = catalog.packages.find(packageRow => packageRow.id === std);
  assert.equal(row.version, '1.6.0');
  assert.equal(row.profile, 'resource');
  assert.deepEqual(row.views, ['rust_component', 'rust_core'], 'Std replacement requires both generated Rust SDKs');
  assert.deepEqual(cohort.replaced, {
    id: std, version: row.version, manifest_sha256: row.manifest_sha256,
    root_inventory_sha256: row.root_inventory_sha256, refresh_receipt_sha256: cohort.replaced.refresh_receipt_sha256,
    producer_sha256: cohort.replaced.producer_sha256, provider_sha256: cohort.replaced.provider_sha256,
  });
  for (const key of ['refresh_receipt_sha256', 'producer_sha256', 'provider_sha256']) {
    assert.match(cohort.replaced[key], /^[0-9a-f]{64}$/);
  }
  const entries = row.files.map(({ path, bytes: size, sha256 }) =>
    [path.slice(row.root.length + 1), { bytes: size, sha256 }]);
  const inventory = Object.fromEntries(entries);
  assert.equal(hash(JSON.stringify(inventory)), row.root_inventory_sha256);
  const readRoot = path => {
    assert.ok(Object.hasOwn(inventory, path), 'unlisted Std Root file: ' + path);
    return read(row.root + '/' + path);
  };
  const manifestBytes = readRoot('lib.json');
  assert.equal(hash(manifestBytes), row.manifest_sha256);
  const manifest = JSON.parse(manifestBytes);
  assert.equal(manifest.id, row.id);
  assert.equal(manifest.version, row.version);
  assert.equal(manifest.wit.sha256, row.wit_sha256);
  assert.equal(manifest.wit.world, row.wit_world);
  assert.equal(manifest.build.target, row.target);
  assert.deepEqual(row.delivery, { kind: 'wasm-core-component', artifact: descriptor(manifest.artifact),
    component: descriptor(manifest.component), native_status: null, device_qualified: false });
  const providerBytes = payload({ path: 'current/lib_core.wasm', sha256: cohort.replaced.provider_sha256 }, read);
  payload({ path: stdReplacementPaths.priorProvider, sha256: priorStdProviderSha }, read);
  verifyStdRootBinding({ manifest, read: readRoot, providerBytes, licenseBytes: read('LICENSE') });

  const indexBytes = payload(catalog.index, read), index = JSON.parse(indexBytes);
  assert.equal(index.registry_sha256, catalog.registry.sha256);
  assert.deepEqual(sorted(index.packages.map(row => row.package_id)), catalog.packages.map(row => row.id));
  const retainedIndex = index => index.packages.filter(row => row.package_id !== std);
  assert.deepEqual(retainedIndex(index), retainedIndex(priorIndex), 'retained discovery rows');
  const stdIndex = index.packages.find(row => row.package_id === std);
  const routes = content => {
    const wit = witModel(content);
    return selectedWitRoutes(wit, row.wit_world, new Map([[wit.identity, wit], ...wit.dependencies])).routes;
  };
  const wit = payload(manifest.wit, readRoot);
  const authoredWit = payload(row.source.wit, read);
  const spec = JSON.parse(payload(row.source.spec, read));
  assert.equal(spec.schema, 'wasmc.lib-refresh-source/v2');
  for (const key of ['id', 'version', 'profile']) assert.equal(spec[key], row[key]);
  assert.equal(spec.world, row.wit_world);
  const publicRoutes = routes(wit);
  assert.deepEqual(publicRoutes, routes(authoredWit), 'authored and delivered Std WIT signatures');
  assert.equal(stdIndex.source_path, row.source.wit.path);
  assert.equal(stdIndex.wit_sha256, row.source.wit.sha256);
  assert.equal(stdIndex.wit_route, manifest.wit.package);
  assert.equal(stdIndex.description, spec.description);
  for (const key of ['version', 'target', 'profile']) assert.equal(stdIndex[key], row[key]);
  assert.deepEqual(sorted(stdIndex.apis.map(api => stdIndex.wit_route + '/' + api.route)), sorted(publicRoutes.keys()));
  assert.deepEqual(stdIndex.delivery, {
    manifest_sha256: row.manifest_sha256, receipt_sha256: cohort.replaced.refresh_receipt_sha256,
    artifact_kind: row.delivery.kind, artifact_path: row.delivery.artifact.path,
    artifact_sha256: row.delivery.artifact.sha256, component_sha256: row.delivery.component.sha256,
  });

  const search = catalog.packages.find(row => row.id === 'wasmc-lib-search');
  const caller = new CurrentSearchCaller(indexBytes, read(search.root + '/artifact.wasm'), read(search.root + '/core-abi.json'));
  const hits = currentIndexEntries(index);
  assert.deepEqual(caller.snapshot(), { tag: 'ok', value: {
    entry_count: hits.length, package_count: catalog.packages.length, api_count: hits.length - catalog.packages.length,
    bound_package_count: catalog.packages.length, registry_sha256: catalog.registry.sha256, index_sha256: hash(indexBytes),
  } });
  for (const hit of hits) assert.deepEqual(caller.lookup(hit.identity), { tag: 'ok', value: hit });
  return { caller, closure: {
    schema: 'wasmc.std-replacement-public-closure/v1', catalog_sha256: sha, predecessor_catalog_sha256: priorSha,
    index_sha256: catalog.index.sha256, packages: catalog.packages.length, root_files: productPaths.length, index_entries: hits.length,
    std_api_routes: publicRoutes.size, private_provenance_verified: false, public_release_admission: false,
  } };
}

export function verifyStdReplacementOverlay(bytes, sha, read, productPaths) {
  return openStdReplacement(bytes, sha, read, productPaths).closure;
}

export function searchStdReplacementOverlay(bytes, sha, read, selection, offset, limit, productPaths) {
  const { caller, closure } = openStdReplacement(bytes, sha, read, productPaths);
  return { schema: 'wasmc.public-current-lib-search/std-replacement-v1', catalog_sha256: closure.catalog_sha256,
    index_sha256: closure.index_sha256, selection_authority: false, offset, limit, result: caller.search(selection, offset, limit) };
}
