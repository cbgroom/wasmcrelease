import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { currentIndex } from './lib-current-index-v2.mjs';
import { CurrentSearchCaller } from './current-lib-search-v3.mjs';
import { currentProductReader, hash, pinnedCurrentCatalog } from './current-lib-release-v3.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const read = currentProductReader(root);
const { catalog } = pinnedCurrentCatalog(read('catalog/libs-current-v2.json'));
const searchRoot = catalog.packages.find(row => row.id === 'wasmc-lib-search');
const artifact = read(searchRoot.root + '/artifact.wasm');
const abi = read(searchRoot.root + '/core-abi.json');
assert.equal(hash(artifact), searchRoot.delivery.artifact.sha256);
const generated = await currentIndex(root);
const preview = new CurrentSearchCaller(generated.bytes, artifact, abi);
const query = text => ({ text, package_id: null, profile: null, bound_only: false });
const hits = (caller, text) => {
  const result = caller.search(query(text), 0, 16);
  assert.equal(result.tag, 'ok');
  return result.value;
};

const result = hits(preview, 'json parse');
assert.ok(result.some(hit => hit.wit_route === 'wasmc:json@0.2.4/document#select-values-bytes'));
assert.ok(result.some(hit => hit.wit_route === 'wasmc:json@0.2.4/document#validate-bytes'));
assert.ok(hits(preview, 'utf8 decode').some(hit => hit.wit_route === 'wasmc:text@0.0.2/text#from-utf8-or'));
assert.ok(hits(preview, 'split string').some(hit => hit.wit_route === 'wasmc:text@0.0.2/text#split'));
assert.ok(hits(preview, 'base64 decode').some(hit => hit.wit_route === 'wasmc:std@1.5.2/base64#try-decode-standard'));
assert.deepEqual(hits(preview, 'json parse nonexistent capability'), []);
assert.ok(result.every(hit => hit.delivery === null));
assert.equal(generated.inputs['libspec/discovery-hints.json'],
  hash(readFileSync(new URL('../libspec/discovery-hints.json', import.meta.url))));
const snapshot = preview.snapshot();
assert.equal(snapshot.tag, 'ok');
assert.equal(snapshot.value.index_sha256, hash(generated.bytes));
console.log(JSON.stringify({ accepted: true, snapshot: snapshot.value, recovered_json_routes: result.length }));
