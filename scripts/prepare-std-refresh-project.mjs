#!/usr/bin/env node
import assert from 'node:assert/strict';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { verifyCryptoAdditiveOverlayPinned } from './crypto-additive-overlay-v1.mjs';
import { currentProductPaths, currentProductReader, hash } from './current-lib-release-v3.mjs';

const priorCandidatePath = 'channels/candidates/0.0.35.json';
const priorCandidateSha = '6b7743ca4bc844352cd332efb172a7b484e25fce9829c5e319be8dadd31849e4';
const stdSource = 'libspec/wasmc-std';
const registryPath = 'libspec/registry.json';
const policyPath = 'libspec/rust-policy.json';
const lockPath = 'libspec/Cargo.lock';
const generatedBy = [
  'lib-refresh-v2.mjs', 'lib-refresh-runner-v2.mjs', 'lib-refresh-cache-v2.mjs',
  'lib-refresh-native-v2.mjs', 'lib-refresh-resource-core-v2.mjs', 'lib-refresh-upstream-source-v2.mjs',
].map(file => 'scripts/' + file);

function isRetained(path) {
  const selected = path.startsWith(stdSource + '/') || path.startsWith('current-libs/wasmc-std/');
  return !selected && /^(?:current-libs\/|libspec\/|licenses\/|standard\/|sdk\/wasmc-core-runtime\/|admission\/(?:crypto-|json-overlay-))/.test(path);
}

export function verifyRetainedStdInputs(repo, baseline) {
  const read = currentProductReader(repo), readPrior = currentProductReader(baseline);
  const priorBytes = readPrior(priorCandidatePath);
  assert.equal(hash(priorBytes), priorCandidateSha, 'independent v0.0.35 candidate digest');
  const prior = JSON.parse(priorBytes);
  const catalogBytes = readPrior(prior.current_catalog.path);
  const predecessor = verifyCryptoAdditiveOverlayPinned(catalogBytes, prior.current_catalog.sha256,
    readPrior, currentProductPaths(baseline));
  const retained = prior.product_files.filter(file => isRetained(file.path));
  for (const file of retained) {
    const bytes = read(file.path);
    assert.equal(bytes.length, file.bytes, 'retained input size: ' + file.path);
    assert.equal(hash(bytes), file.sha256, 'retained input digest: ' + file.path);
  }
  return { prior, predecessor, paths: retained.map(file => file.path) };
}

export async function prepareStdRefreshProject({ repo, baseline, lock, lockSha256, out }) {
  assert.match(lockSha256 ?? '', /^[0-9a-f]{64}$/);
  const read = currentProductReader(repo);
  const lockBytes = await readFile(lock);
  assert.equal(hash(lockBytes), lockSha256, 'independent Std Cargo.lock digest');
  const { predecessor, paths } = verifyRetainedStdInputs(repo, baseline);

  const spec = JSON.parse(read(stdSource + '/lib.json'));
  assert.equal(spec.id, 'wasmc-std');
  assert.equal(spec.version, '1.6.0');
  assert.equal(spec.profile, 'resource');
  assert.deepEqual(spec.wit_dependencies ?? [], []);
  assert.deepEqual(spec.shared_modules ?? [], []);
  const registry = JSON.parse(read(registryPath)), policy = JSON.parse(read(policyPath));
  assert.equal(registry.schema, 'wasmc.lib-refresh-registry/v2');
  assert.equal(policy.schema, 'wasmc.lib-refresh-rust-policy/v2');
  const libs = registry.libs.filter(row => row.id === spec.id);
  assert.deepEqual(libs, [{ id: spec.id, source: stdSource }]);
  const dependencies = Object.fromEntries(Object.entries(policy.dependencies)
    .filter(([name]) => spec.dependencies.includes(name)));
  assert.deepEqual(Object.keys(dependencies).sort(), [...spec.dependencies].sort());
  const authoring = currentProductPaths(repo, stdSource);
  assert.deepEqual(authoring, ['adapter.rs', 'delta.rs', 'lib.json', 'lib.wit'].map(name => stdSource + '/' + name));

  const encode = value => Buffer.from(JSON.stringify(value, null, 2) + '\n');
  const files = new Map([
    [registryPath, encode({ ...registry, libs })],
    [policyPath, encode({ ...policy, edition: '2024', dependencies, shared_modules: {} })],
    [lockPath, lockBytes],
  ]);
  for (const path of ['LICENSE', ...generatedBy, ...authoring]) {
    files.set(path, read(path));
  }
  await mkdir(out);
  for (const [path, bytes] of files) {
    const target = join(out, path);
    await mkdir(dirname(target), { recursive: true });
    await writeFile(target, bytes, { flag: 'wx' });
  }
  return {
    schema: 'wasmc.std-refresh-project/v1',
    predecessor_catalog_sha256: predecessor.catalog_sha256,
    retained_files: paths.length,
    project_inputs: Object.fromEntries([...files].map(([path, bytes]) => [path, hash(bytes)])),
    refresh_accepted: false,
  };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [repo, baseline, lock, lockSha256, out, ...extra] = process.argv.slice(2);
  assert.equal(extra.length, 0, 'usage: prepare-std-refresh-project.mjs REPO BASELINE LOCK LOCK_SHA256 OUT');
  console.log(JSON.stringify(await prepareStdRefreshProject({ repo, baseline, lock, lockSha256, out })));
}
