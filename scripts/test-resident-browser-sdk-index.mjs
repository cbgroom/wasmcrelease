import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
import {currentProductPaths, currentProductReader, hash} from './current-lib-release-v3.mjs';
import {indexPath, searchResidentBrowserSdk} from './wasmc-browser-sdk-search.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const read = currentProductReader(root);
const paths = currentProductPaths(root);
const bytes = read(indexPath);
const indexPin = hash(bytes);
const {surface} = JSON.parse(bytes);
const manifest = surface.manifest_sha256;
const sdk = JSON.parse(read(surface.manifest));
const result = searchResidentBrowserSdk(read, paths, indexPin, manifest, 'git backup');
assert.equal(result.result.tag, 'ok');
assert.deepEqual(result.result.value.map(row => row.identity), [`${sdk.id}@${sdk.version}`]);
assert.deepEqual(result.deliveries.map(row => [row.kind, row.version]), [
  ['core', '0.2.0'], ['component', '0.2.0'], ['browser-sdk', sdk.version],
]);
assert.equal(result.deliveries[2].manifest.sha256, manifest);
assert.deepEqual(searchResidentBrowserSdk(read, paths, indexPin, manifest, 'git backup', 1).result.value, []);
assert.deepEqual(searchResidentBrowserSdk(read, paths, indexPin, manifest, 'unrelated').result.value, []);
assert.throws(() => searchResidentBrowserSdk(read, paths, '0'.repeat(64), manifest), /index identity/);
assert.throws(() => searchResidentBrowserSdk(read, paths, indexPin, '0'.repeat(64)), /manifest identity/);
for (const name of [sdk.component, sdk.browser_entry, sdk.host_git_reader, ...Object.values(sdk.index_workers)]) {
  const path = `sdk/${sdk.id}/${sdk.version}/${name}`;
  assert.ok(!/\/(?:Users|home)\/[^\s/]+\//.test(read(path).toString()), `build-host path in ${name}`);
  const altered = input => input === path ? Buffer.alloc(read(path).length) : read(input);
  assert.throws(() => searchResidentBrowserSdk(altered, paths, indexPin, manifest), /browser SDK hash/);
}
console.log(JSON.stringify({passed: true, identity: result.result.value[0].identity,
  catalog_sha256: result.catalog_sha256, index_sha256: indexPin, manifest_sha256: manifest}));
