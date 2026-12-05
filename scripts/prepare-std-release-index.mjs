#!/usr/bin/env node
import assert from 'node:assert/strict';
import { readFile, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { currentProductReader, hash, pinnedCurrentCatalog, resolveCurrentPackage } from './current-lib-release-v3.mjs';
import { CurrentSearchCaller, currentIndexEntries } from './current-lib-search-v3.mjs';
import { selectedWitRoutes, witModel } from './current-wit-routes-v3.mjs';
import { currentIndex } from './lib-current-index-v2.mjs';

const std = 'wasmc-std';
const catalogPath = 'catalog/libs-current-v2.json';

function witSignatures(bytes, world) {
  const wit = witModel(bytes);
  const models = new Map([[wit.identity, wit], ...wit.dependencies]);
  return new Map([...selectedWitRoutes(wit, world, models).routes].map(([route, signature]) =>
    [route.slice(wit.identity.length + 1), signature]));
}

export async function prepareStdReleaseIndex({ baseline, project, runRoot, receiptSha256, producerSha256, witTool }) {
  const read = currentProductReader(baseline), readProject = currentProductReader(project);
  const catalogBytes = read(catalogPath);
  const { catalog, sha256: catalogSha } = pinnedCurrentCatalog(catalogBytes);
  assert.equal(catalog.version, '0.0.35');
  const priorIndexBytes = read(catalog.index.path);
  assert.equal(priorIndexBytes.length, catalog.index.bytes);
  assert.equal(hash(priorIndexBytes), catalog.index.sha256, 'released index digest');
  const priorIndex = JSON.parse(priorIndexBytes);
  assert.equal(priorIndex.registry_sha256, catalog.registry.sha256);
  assert.deepEqual(priorIndex.packages.map(row => row.package_id).sort(), catalog.packages.map(row => row.id));

  const previous = catalog.packages.find(row => row.id === std);
  const search = catalog.packages.find(row => row.id === 'wasmc-lib-search');
  for (const row of [previous, search]) resolveCurrentPackage(catalogBytes, catalogSha, row, read);

  const bindings = [];
  if ([runRoot, receiptSha256, producerSha256].some(value => value !== undefined)) {
    assert.ok(runRoot, 'scoped refresh run is required');
    assert.match(receiptSha256 ?? '', /^[0-9a-f]{64}$/);
    assert.match(producerSha256 ?? '', /^[0-9a-f]{64}$/);
    runRoot = resolve(runRoot);
    const receiptBytes = await readFile(join(runRoot, 'refresh-receipt.json'));
    assert.equal(hash(receiptBytes), receiptSha256, 'independent Std refresh receipt digest');
    const receipt = JSON.parse(receiptBytes);
    assert.equal(receipt.schema, 'wasmc.lib-refresh-receipt/v2');
    assert.equal(receipt.accepted, true, 'Std refresh must have passed');
    assert.equal(receipt.producer.sha256, producerSha256, 'independent Std producer digest');
    assert.deepEqual(receipt.selected, [std]);
    assert.equal(receipt.rows.length, 1);
    const row = receipt.rows[0];
    assert.equal(row.id, std);
    assert.equal(row.state, 'verified');
    assert.equal(row.profile, 'resource');
    assert.ok(row.resource_core_inputs, 'resource Core SDK and plan require the source-derived Core inputs');
    bindings.push({ run_root: runRoot, receipt_sha256: receiptSha256 });
  }
  const scoped = await currentIndex(project, bindings, witTool);
  assert.equal(scoped.index.packages.length, 1);
  const [next] = scoped.index.packages;
  assert.equal(next.package_id, std);
  assert.equal(next.version, '1.6.0');
  assert.equal(next.profile, previous.profile);
  const oldSignatures = witSignatures(read(previous.root + '/lib.wit'), previous.wit_world);
  const newSignatures = witSignatures(readProject(next.source_path), previous.wit_world);
  for (const [route, signature] of oldSignatures) {
    assert.deepEqual(newSignatures.get(route), signature, 'previous public WIT signature: ' + route);
  }
  assert.deepEqual(next.apis.map(api => api.route).sort(), [...newSignatures.keys()].sort());

  const index = {
    ...priorIndex,
    source_fingerprint: hash(JSON.stringify({
      predecessor: priorIndex.source_fingerprint,
      std: scoped.index.source_fingerprint,
      std_rust_policy_sha256: hash(readProject('libspec/rust-policy.json')),
      std_cargo_lock_sha256: hash(readProject('libspec/Cargo.lock')),
    })),
    packages: priorIndex.packages.map(row => row.package_id === std ? next : row),
  };
  const bytes = Buffer.from(JSON.stringify(index) + '\n');
  const caller = new CurrentSearchCaller(bytes, read(search.root + '/artifact.wasm'), read(search.root + '/core-abi.json'));
  const entries = currentIndexEntries(index);
  assert.deepEqual(caller.snapshot(), { tag: 'ok', value: {
    entry_count: entries.length, package_count: index.packages.length, api_count: entries.length - index.packages.length,
    bound_package_count: index.packages.filter(row => row.delivery).length,
    registry_sha256: index.registry_sha256, index_sha256: hash(bytes),
  } });
  for (const entry of entries) assert.deepEqual(caller.lookup(entry.identity), { tag: 'ok', value: entry });
  const selection = { text: '', package_id: null, profile: null, bound_only: false };
  const pages = [];
  for (let offset = 0; offset < entries.length; offset += 64) {
    const page = caller.search(selection, offset, 64);
    assert.equal(page.tag, 'ok');
    pages.push(...page.value);
  }
  assert.deepEqual(pages, entries);
  const stdEntries = entries.filter(entry => entry.package_id === std);
  const bound = [];
  for (let offset = 0; offset < stdEntries.length; offset += 64) {
    const page = caller.search({ ...selection, package_id: std, bound_only: true }, offset, 64);
    assert.equal(page.tag, 'ok');
    bound.push(...page.value);
  }
  assert.deepEqual(bound, next.delivery ? stdEntries : []);
  return { bytes, receipt: {
    index_sha256: hash(bytes), entries: entries.length, reused_packages: index.packages.length - 1,
    retained_std_signatures: oldSignatures.size, new_std_routes: newSignatures.size - oldSignatures.size,
    bound_std_routes: next.delivery ? next.apis.length : 0,
    std_refresh_receipt_sha256: next.delivery?.receipt_sha256 ?? null,
    formal_release: false,
  } };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [baseline, project, output, runRoot, receiptSha256, producerSha256, ...extra] = process.argv.slice(2);
  assert.ok(output && extra.length === 0,
    'usage: prepare-std-release-index.mjs BASELINE PROJECT OUTPUT [RUN_ROOT RECEIPT_SHA256 PRODUCER_SHA256]');
  const { bytes, receipt } = await prepareStdReleaseIndex({ baseline, project, runRoot, receiptSha256, producerSha256 });
  await writeFile(output, bytes, { flag: 'wx' });
  console.log(JSON.stringify(receipt));
}
