#!/usr/bin/env node
import assert from 'node:assert/strict';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  checkedCurrentCatalog, currentProductPaths, currentProductReader, hash, pinnedCurrentCatalog, resolveCurrentPackage,
} from './current-lib-release-v3.mjs';
import { generatedLib } from './generated-lib-v2.mjs';
import { digest, verifyRoot } from './lib-refresh-cache-v2.mjs';
import { prepareStdReleaseIndex } from './prepare-std-release-index.mjs';
import {
  priorStdProviderSha, stdReplacementPaths, stdReplacementSchema, verifyStdReplacementOverlay, verifyStdRootBinding,
} from './std-replacement-overlay.mjs';

const std = 'wasmc-std';
const catalogPath = 'catalog/libs-current-v2.json';
const pin = (path, bytes) => ({ path, bytes: bytes.length, sha256: hash(bytes) });
const jsonBytes = value => Buffer.from(JSON.stringify(value, null, 2) + '\n');

export async function inspectStdInstallRoot({ root, project, version, providerBytes }) {
  const { manifest, files, manifest_sha256: manifestSha } = await verifyRoot(root, std, version, 'resource', true);
  const read = currentProductReader(root);
  const source = currentProductReader(project);
  verifyStdRootBinding({ manifest, read, providerBytes, licenseBytes: source('LICENSE') });

  const path = 'current-libs/' + std + '/' + version;
  const spec = 'libspec/' + std + '/lib.json', wit = 'libspec/' + std + '/lib.wit';
  const artifact = pin(manifest.artifact.path, read(manifest.artifact.path));
  const component = pin(manifest.component.path, read(manifest.component.path));
  return {
    id: std, version, profile: 'resource', target: manifest.build.target, root: path,
    manifest_sha256: manifestSha, root_inventory_sha256: digest(files),
    wit_sha256: manifest.wit.sha256, wit_world: manifest.wit.world,
    source: { spec: pin(spec, source(spec)), wit: pin(wit, source(wit)) },
    views: Object.keys(manifest.bindings).sort(),
    delivery: { kind: 'wasm-core-component', artifact, component, native_status: null, device_qualified: false },
    files: Object.entries(files).map(([name, entry]) => ({ path: path + '/' + name, ...entry })),
  };
}

export async function prepareStdInstallCatalog({
  baseline, project, runRoot, receiptSha256, producerSha256, provider, version, artifactCommit, out,
}) {
  assert.match(version ?? '', /^0\.0\.(?:3[6-9]|[4-9][0-9]|[1-9][0-9]{2,})$/);
  assert.match(artifactCommit ?? '', /^[0-9a-f]{40}$/);
  assert.ok(runRoot && receiptSha256 && producerSha256, 'complete Std refresh is required');
  const index = await prepareStdReleaseIndex({ baseline, project, runRoot, receiptSha256, producerSha256 });
  assert.equal(index.receipt.std_refresh_receipt_sha256, receiptSha256);
  const produced = await generatedLib(std, resolve(runRoot));
  assert.equal(produced.receipt_sha256, receiptSha256);
  const providerBytes = await readFile(provider);
  const row = await inspectStdInstallRoot({ root: produced.root, project, version: '1.6.0', providerBytes });
  assert.equal(row.manifest_sha256, produced.row.manifest_sha256);
  assert.equal(row.root_inventory_sha256, produced.row.root_inventory_sha256);
  const { delivery } = JSON.parse(index.bytes).packages.find(item => item.package_id === std);
  assert.equal(delivery.manifest_sha256, row.manifest_sha256);
  assert.equal(delivery.artifact_sha256, row.delivery.artifact.sha256);
  assert.equal(delivery.component_sha256, row.delivery.component.sha256);

  const readPrior = currentProductReader(baseline), readProject = currentProductReader(project);
  const readStd = currentProductReader(produced.root);
  const oldBytes = readPrior(catalogPath);
  const { catalog: prior, sha256: priorSha } = pinnedCurrentCatalog(oldBytes);
  assert.equal(prior.version, '0.0.35');
  const priorStd = prior.packages.find(entry => entry.id === std);
  resolveCurrentPackage(oldBytes, priorSha, priorStd, readPrior);
  const priorPlan = JSON.parse(readPrior(priorStd.root + '/typed-resource-plan.json'));
  const priorProvider = readPrior('current/lib_core.wasm');
  assert.equal(priorPlan.input.package.dependencies[0].artifact_sha256, priorStdProviderSha);
  assert.equal(hash(priorProvider), priorStdProviderSha, 'retained Std CoreLib dependency');
  const cohortBytes = jsonBytes({
    schema: stdReplacementSchema,
    predecessor_catalog_sha256: priorSha,
    replaced: {
      id: std, version: row.version, manifest_sha256: row.manifest_sha256,
      root_inventory_sha256: row.root_inventory_sha256, refresh_receipt_sha256: receiptSha256,
      producer_sha256: producerSha256, provider_sha256: hash(providerBytes),
    },
    public_admission: false,
  });
  const catalogBytes = jsonBytes({
    ...prior, version, package_authority_commit: artifactCommit,
    index: pin(prior.index.path, index.bytes), cohort: pin(stdReplacementPaths.cohort, cohortBytes),
    packages: prior.packages.map(old => old.id === std ? row : old),
  });
  const catalogSha = hash(catalogBytes);
  const catalog = checkedCurrentCatalog(catalogBytes, catalogSha);
  const registry = readPrior(prior.registry.path);
  assert.deepEqual(pin(prior.registry.path, registry), prior.registry);
  const files = new Map([
    [catalogPath, catalogBytes], [catalog.index.path, index.bytes], [stdReplacementPaths.cohort, cohortBytes],
    [prior.registry.path, registry], [stdReplacementPaths.priorCatalog, oldBytes],
    [stdReplacementPaths.priorIndex, readPrior(prior.index.path)], ['LICENSE', readProject('LICENSE')],
    ['current/lib_core.wasm', providerBytes],
    [stdReplacementPaths.priorProvider, priorProvider],
  ]);
  for (const entry of catalog.packages) {
    const readRoot = entry.id === std ? path => readStd(path.slice(entry.root.length + 1)) : readPrior;
    for (const file of entry.files) files.set(file.path, readRoot(file.path));
    const readSource = entry.id === std ? readProject : readPrior;
    for (const source of Object.values(entry.source)) {
      const bytes = readSource(source.path);
      assert.deepEqual(pin(source.path, bytes), source, 'catalog source pin');
      files.set(source.path, bytes);
    }
    resolveCurrentPackage(catalogBytes, catalogSha, entry, path => files.get(path));
  }

  verifyStdReplacementOverlay(catalogBytes, catalogSha, path => files.get(path),
    catalog.packages.flatMap(entry => entry.files.map(file => file.path)));
  await mkdir(out);
  for (const [path, bytes] of files) {
    const destination = join(out, path);
    await mkdir(dirname(destination), { recursive: true });
    await writeFile(destination, bytes, { flag: 'wx' });
  }
  const reread = currentProductReader(out);
  const closure = verifyStdReplacementOverlay(reread(catalogPath), catalogSha, reread, currentProductPaths(out));
  const lock = resolveCurrentPackage(reread(catalogPath), catalogSha, row, reread);
  const lockBytes = jsonBytes(lock);
  await writeFile(join(out, 'std-install-lock.json'), lockBytes, { flag: 'wx' });
  return { catalog_sha256: catalogSha, index_sha256: index.receipt.index_sha256,
    lock_sha256: hash(lockBytes), retained_packages: catalog.packages.length - 1, artifact_commit: artifactCommit,
    closure, artifact_commit_remote_readback_required: true, formal_release: false };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [baseline, project, runRoot, receiptSha256, producerSha256, provider, version, artifactCommit, out, ...extra] =
    process.argv.slice(2);
  assert.ok(out && extra.length === 0, 'usage: prepare-std-install-catalog.mjs BASELINE PROJECT RUN_ROOT RECEIPT_SHA256 PRODUCER_SHA256 PROVIDER VERSION ARTIFACT_COMMIT OUTPUT');
  console.log(JSON.stringify(await prepareStdInstallCatalog({
    baseline, project, runRoot, receiptSha256, producerSha256, provider, version, artifactCommit, out,
  })));
}
