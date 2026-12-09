#!/usr/bin/env node
import assert from 'node:assert/strict';
import {fileURLToPath, pathToFileURL} from 'node:url';
import {resolve} from 'node:path';
import {
  checkedCurrentCatalog, currentProductPaths, currentProductReader, hash,
} from './current-lib-release-v3.mjs';
import {verifyStdReplacementOverlay} from './std-replacement-overlay.mjs';
import {searchMemoryBrowserSdk, verifyMemoryLibraryDeliveries} from './memory-browser-sdk.mjs';

export const indexPath = 'libs/mcpgit-resident-memory/browser-index.json';
const frozenDeliveryPath = 'libs/mcpgit-resident-memory/deliveries.json';
const catalogPath = 'catalog/libs-current-v2.json';

export function searchResidentBrowserSdk(read, paths, indexPin, manifestPin, text = '', offset = 0, limit = 16) {
  const indexBytes = read(indexPath);
  assert.match(indexPin, /^[a-f0-9]{64}$/);
  assert.equal(hash(indexBytes), indexPin, 'Browser SDK index identity');
  const index = JSON.parse(indexBytes);
  assert.equal(index.schema, 'wasmc.resident-browser-sdk-index/v1');
  const catalogBytes = read(catalogPath);
  const catalog = checkedCurrentCatalog(catalogBytes, index.catalog_sha256);
  verifyStdReplacementOverlay(catalogBytes, index.catalog_sha256, read, paths);
  assert.equal(index.surface.manifest_sha256, manifestPin, 'SDK manifest identity');

  const deliveryBytes = Buffer.from(JSON.stringify(index.delivery_index));
  const surface = {...index.surface, library_deliveries: {path: frozenDeliveryPath, sha256: hash(deliveryBytes)}};
  // This independent delivery index uses the installed v0.0.37 engine.
  // Leave the frozen product files and its default discovery route intact.
  const overlay = path => path === 'release-surfaces.json'
    ? Buffer.from(JSON.stringify({browser_sdk: surface}))
    : path === frozenDeliveryPath ? deliveryBytes : read(path);
  const deliveries = verifyMemoryLibraryDeliveries(overlay, catalog, surface);
  const browser = deliveries.find(({kind}) => kind === 'browser-sdk');
  const sdk = JSON.parse(read(surface.manifest));
  assert.deepEqual(sdk.index_workers, { indexeddb: 'indexeddb-index-worker.mjs', opfs: 'opfs-index-worker.mjs' });
  assert.deepEqual(browser.index_workers, Object.fromEntries(
    Object.entries(sdk.index_workers).map(([backend, file]) => [backend, {
      path: `libs/mcpgit-resident-memory/browser/${sdk.version}/${file}`, ...sdk.files[file],
      release_path: `sdk/${sdk.id}/${sdk.version}/${file}`,
    }]),
  ));

  const search = searchMemoryBrowserSdk(overlay, catalog, index.catalog_sha256, manifestPin,
    {text, package_id: sdk.id, profile: null, bound_only: true}, offset, limit);
  return {...search, delivery_index_sha256: indexPin, deliveries};
}

if (process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url) {
  const root = fileURLToPath(new URL('../', import.meta.url));
  const [indexPin, manifestPin, ...words] = process.argv.slice(2);
  if (!indexPin || !manifestPin) throw new Error('Provide the independent Browser SDK index and manifest SHA256 values');
  console.log(JSON.stringify(searchResidentBrowserSdk(currentProductReader(root),
    currentProductPaths(root), indexPin, manifestPin, words.join(' ')), null, 2));
}
