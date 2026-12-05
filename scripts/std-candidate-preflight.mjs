import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { resolve } from 'node:path';
import { checkedCurrentCatalog, currentProductPaths, currentProductReader, hash } from './current-lib-release-v3.mjs';
import { generatedLib } from './generated-lib-v2.mjs';
import { validateJsonDerivedSourceAdmission } from './json-derived-source-admission-v1.mjs';
import { prepareStdReleaseIndex } from './prepare-std-release-index.mjs';
import { verifyRetainedStdInputs } from './prepare-std-refresh-project.mjs';
import { verifyStdReplacementOverlay } from './std-replacement-overlay.mjs';

const catalogPath = 'catalog/libs-current-v2.json';

export function validateStdCandidateSource(candidate, catalog, cohort) {
  assert.deepEqual(candidate.std_source_admission, {
    schema: 'wasmc.std-candidate-source-admission/v1',
    source_commit: candidate.lib_source_authority,
    refresh_receipt_sha256: cohort.replaced.refresh_receipt_sha256,
    producer_sha256: cohort.replaced.producer_sha256,
    root_inventory_sha256: cohort.replaced.root_inventory_sha256,
    artifact_commit: catalog.package_authority_commit,
  }, 'Std candidate Source receipt does not match the catalog cohort');
  validateJsonDerivedSourceAdmission(candidate.derived_source_admission);
}

function sourceMaster(repo) {
  const git = (...args) => execFileSync('git', ['-C', repo, ...args],
    { encoding: 'utf8', timeout: 15000 }).trim();
  assert.equal(git('remote', 'get-url', 'origin'), 'https://github.com/yxsicd/wasmc.git', 'canonical Source origin');
  const remote = /^([0-9a-f]{40})\s+refs\/heads\/master$/.exec(
    git('ls-remote', '--exit-code', 'origin', 'refs/heads/master'),
  );
  assert.ok(remote, 'canonical Source master unavailable');
  return remote[1];
}

export async function verifyStdCandidatePreflight(repo, options, libSource, version) {
  const { baseline, project, runRoot, receiptSha256, producerSha256, catalogSha256, sourceRepo } = options;
  for (const pin of [receiptSha256, producerSha256, catalogSha256]) assert.match(pin ?? '', /^[0-9a-f]{64}$/);
  assert.match(libSource, /^[0-9a-f]{40}$/);
  const read = currentProductReader(repo);
  const catalogBytes = read(catalogPath);
  const catalog = checkedCurrentCatalog(catalogBytes, catalogSha256);
  assert.equal(catalog.version, version);
  const rootPaths = catalog.packages.flatMap(row => currentProductPaths(repo, row.root));
  const closure = verifyStdReplacementOverlay(catalogBytes, catalogSha256, read, rootPaths);
  const cohort = JSON.parse(read(catalog.cohort.path));
  assert.equal(cohort.replaced.refresh_receipt_sha256, receiptSha256);
  assert.equal(cohort.replaced.producer_sha256, producerSha256);

  const retained = verifyRetainedStdInputs(repo, baseline);
  assert.equal(retained.predecessor.catalog_sha256, closure.predecessor_catalog_sha256);
  const derivedSource = retained.prior.derived_source_admission;
  validateJsonDerivedSourceAdmission(derivedSource);
  const master = sourceMaster(sourceRepo);
  const integrated = spawnSync('git', ['-C', sourceRepo, 'merge-base', '--is-ancestor', libSource, master],
    { timeout: 15000, encoding: 'utf8' });
  if (integrated.error) throw integrated.error;
  assert.equal(integrated.status, 0, 'Std producer Source must be integrated on canonical master');
  const index = await prepareStdReleaseIndex({ baseline, project, runRoot, receiptSha256, producerSha256 });
  assert.deepEqual(index.bytes, read(catalog.index.path), 'fresh Std index differs from staged catalog');
  const produced = await generatedLib('wasmc-std', resolve(runRoot));
  assert.equal(produced.receipt_sha256, receiptSha256);
  assert.equal(produced.row.resource_core_inputs.source_commit, libSource, 'Std Core assembly Source commit');
  assert.equal(produced.row.resource_core_inputs.assembly.provider.sha256, cohort.replaced.provider_sha256);
  assert.equal(produced.row.root_inventory_sha256, cohort.replaced.root_inventory_sha256);
  assert.equal(produced.row.manifest_sha256, cohort.replaced.manifest_sha256);
  const scopedRead = currentProductReader(project);
  const sourcePaths = currentProductPaths(repo, 'libspec/wasmc-std');
  for (const path of sourcePaths) {
    assert.deepEqual(read(path), scopedRead(path), 'selected Std authoring drift: ' + path);
    assert.equal(hash(read(path)), produced.receipt.source_digests[path], 'Std refresh authoring input: ' + path);
  }
  for (const [file, digest] of Object.entries(produced.receipt.generator_digests)) {
    assert.equal(hash(read('scripts/' + file)), digest, 'Std refresh generator drift: ' + file);
  }
  assert.equal(sourceMaster(sourceRepo), master, 'Source master changed during Std preflight');
  return {
    closure,
    paths: [...retained.paths, ...sourcePaths],
    derivedSource,
    admission: {
      schema: 'wasmc.std-candidate-source-admission/v1', source_commit: libSource,
      refresh_receipt_sha256: receiptSha256, producer_sha256: producerSha256,
      root_inventory_sha256: cohort.replaced.root_inventory_sha256, artifact_commit: catalog.package_authority_commit,
    },
  };
}
