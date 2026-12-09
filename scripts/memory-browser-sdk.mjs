import assert from 'node:assert/strict';
import {hash} from './current-lib-release-v3.mjs';
import {CurrentSearchCaller} from './current-lib-search-v3.mjs';

export function verifyMemoryBrowserSdk(read, expectedSha256) {
  const {browser_sdk: surface} = JSON.parse(read('release-surfaces.json'));
  assert.ok(surface, 'Memory-next browser release surface missing');
  assert.match(expectedSha256 ?? '', /^[a-f0-9]{64}$/, 'independent SDK manifest SHA256 required');
  assert.equal(surface.manifest_sha256, expectedSha256, 'browser surface manifest pin');
  assert.match(surface.manifest, /^sdk\/mcpgit-resident-memory-browser\/\d+\.\d+\.\d+\/sdk\.json$/);

  const bytes = read(surface.manifest);
  assert.equal(hash(bytes), expectedSha256, 'browser SDK manifest identity');
  const sdk = JSON.parse(bytes);
  const root = `sdk/${sdk.id}/${sdk.version}`;
  assert.equal(surface.manifest, `${root}/sdk.json`);
  assert.equal(sdk.schema, 'wasmc.browser-sdk/v1');
  assert.equal(sdk.candidate_release, surface.candidate_release);
  assert.equal(sdk.target, 'wasm32-wasip2');
  assert.equal(sdk.browser_entry, 'resident.mjs');
  assert.equal(sdk.host_git_reader, 'workspace-git-reader.mjs');
  assert.equal(sdk.component, 'component.wasm');
  assert.equal(sdk.wit, 'lib.wit');

  for (const [file, pin] of Object.entries(sdk.files)) {
    const payload = read(`${root}/${file}`);
    assert.equal(payload.length, pin.bytes, `browser SDK size for ${file}`);
    assert.equal(hash(payload), pin.sha256, `browser SDK hash for ${file}`);
  }
  for (const file of [
    sdk.browser_entry, sdk.host_git_reader, sdk.component, sdk.wit, sdk.receipt,
    'LICENSE', 'SHA256SUMS', 'README.md', 'licenses/cargo-dependency-notices.txt',
    'licenses/jco-transpile.txt', 'licenses/preview2-shim.txt', 'licenses/rust-library.html',
  ]) {
    assert.ok(Object.hasOwn(sdk.files, file), `required browser SDK file ${file}`);
  }
  if (sdk.index_workers !== undefined) {
    assert.deepEqual(sdk.index_workers, {
      indexeddb: 'indexeddb-index-worker.mjs', opfs: 'opfs-index-worker.mjs',
    });
    for (const file of Object.values(sdk.index_workers)) {
      assert.ok(Object.hasOwn(sdk.files, file), `required browser index worker ${file}`);
    }
  }
  return {sdk, root};
}

export function verifyMemoryLibraryDeliveries(read, catalog, surface) {
  const libraryId = 'mcpgit-resident-memory';
  const deliveryPath = `libs/${libraryId}/deliveries.json`;
  assert.equal(surface.library_deliveries.path, deliveryPath);
  const bytes = read(deliveryPath);
  assert.equal(hash(bytes), surface.library_deliveries.sha256, 'Memory library deliveries hash');
  const index = JSON.parse(bytes);
  assert.equal(index.schema, 'wasmc.library-deliveries/v1');
  assert.equal(index.library_id, libraryId);
  assert.deepEqual(index.deliveries.map(row => row.kind), ['core', 'component', 'browser-sdk']);

  const [core, component, browser] = index.deliveries;
  const root = catalog.packages.find(row => row.id === libraryId);
  assert.ok(root, 'Memory library catalog Root');
  for (const [delivery, key] of [[core, 'artifact'], [component, 'component']]) {
    assert.equal(delivery.package_id, root.id);
    assert.equal(delivery.version, root.version);
    assert.equal(delivery.manifest.path, `${root.root}/lib.json`);
    assert.equal(delivery.manifest.sha256, root.manifest_sha256);
    const pin = root.delivery[key];
    assert.deepEqual(delivery.entry, {...pin, path: `${root.root}/${pin.path}`});
  }

  const {sdk, root: sdkRoot} = verifyMemoryBrowserSdk(read, surface.manifest_sha256);
  assert.equal(browser.package_id, sdk.id);
  assert.equal(browser.version, sdk.version);
  assert.equal(browser.wit_package, sdk.wit_route);
  assert.equal(browser.manifest.release_path, surface.manifest);
  assert.equal(browser.manifest.sha256, surface.manifest_sha256);
  assert.equal(browser.manifest.bytes, read(surface.manifest).length);
  for (const [key, file] of [['entry', sdk.browser_entry], ['component', sdk.component],
    ['host_git_reader', sdk.host_git_reader]]) {
    assert.deepEqual(browser[key], {
      path: `libs/${libraryId}/browser/${sdk.version}/${file}`,
      ...sdk.files[file],
      release_path: `${sdkRoot}/${file}`,
    });
  }
  if (sdk.index_workers !== undefined) {
    assert.deepEqual(browser.index_workers, Object.fromEntries(
      Object.entries(sdk.index_workers).map(([backend, file]) => [backend, {
        path: `libs/${libraryId}/browser/${sdk.version}/${file}`,
        ...sdk.files[file],
        release_path: `${sdkRoot}/${file}`,
      }]),
    ));
  }
  return index.deliveries;
}

export function searchMemoryBrowserSdk(read, catalog, catalogSha, manifestSha, selection, offset, limit) {
  const {sdk, root} = verifyMemoryBrowserSdk(read, manifestSha);
  const search = catalog.packages.find(row => row.id === 'wasmc-lib-search');
  assert.ok(search, 'catalog LibSearch engine missing');
  const checked = pin => {
    const bytes = read(pin.path);
    assert.equal(bytes.length, pin.bytes);
    assert.equal(hash(bytes), pin.sha256);
    return bytes;
  };
  const engine = checked({...search.delivery.artifact, path: `${search.root}/${search.delivery.artifact.path}`});
  const abi = checked(search.files.find(row => row.path === `${search.root}/core-abi.json`));
  const index = Buffer.from(JSON.stringify({
    schema: 'wasmc.current-lib-search-index/v2',
    registry_sha256: catalog.registry.sha256,
    source_fingerprint: manifestSha,
    packages: [{
      package_id: sdk.id,
      version: sdk.version,
      target: sdk.target,
      profile: 'resource',
      // LibSearch v2 requires this internal path grammar. The public hit
      // below carries the verified SDK WIT path and browser-specific delivery.
      source_path: `libspec/${sdk.id}/lib.wit`,
      wit_sha256: sdk.files[sdk.wit].sha256,
      // LibSearch requires its index route version to match the delivery
      // version. The browser package and public WIT version independently.
      wit_route: sdk.wit_route.replace(/@\d+\.\d+\.\d+$/, `@${sdk.version}`),
      description: sdk.description,
      delivery: null,
      apis: [],
    }],
  }));
  const caller = new CurrentSearchCaller(index, engine, abi);
  // Browser SDK delivery is independently verified above. LibSearch v2 only
  // models Native and Core/Component Root bindings internally.
  const result = caller.search({...selection, bound_only: false}, offset, limit);
  if (result.tag === 'ok') {
    result.value = result.value.map(hit => ({
      ...hit,
      source_path: `${root}/${sdk.wit}`,
      wit_route: sdk.wit_route,
      delivery: {
        kind: 'browser-sdk',
        manifest: `${root}/sdk.json`,
        manifest_sha256: manifestSha,
        browser_entry: `${root}/${sdk.browser_entry}`,
        host_git_reader: `${root}/${sdk.host_git_reader}`,
        ...(sdk.index_workers && {index_workers: Object.fromEntries(
          Object.entries(sdk.index_workers).map(([backend, file]) => [backend, `${root}/${file}`]))}),
      },
    }));
  }
  return {
    schema: 'wasmc.public-browser-sdk-search/v1',
    catalog_sha256: catalogSha,
    index_sha256: hash(index),
    selection_authority: false,
    offset,
    limit,
    result,
  };
}
