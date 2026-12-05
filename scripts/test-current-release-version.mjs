import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {usesCurrentProductV3, requiresPrivateHelperQualification, requiresCanonicalHostQualification, requiresIfBranchScopeQualification, requiresUnitResultMatchQualification, requiresCanonicalCheckedResultsQualification, currentCheckedQualificationScript, currentHostQualificationScript, currentImportDemandQualificationScript, requiresStringStorageQualification, currentStringQualificationScript, currentCompatibilityPath, assertCompilerQualification} from './current-release-version.mjs';
import {currentV3ProductInputsForVersion} from './release-candidate.mjs';
const hash = bytes => createHash('sha256').update(bytes).digest('hex');
const read = p => readFileSync(new URL('../' + p, import.meta.url));
const q = JSON.parse(read('current/qualification.json'));
const compiler = JSON.parse(read('current/compiler-release.json'));
const compilerManifest = read('current/compiler-release.json');
const check = value => assertCompilerQualification(value, compiler.version, compiler.compiler.sha256, hash(compilerManifest), compilerManifest);
assert.equal(check(q), true);
// Validator-only synthetic successor: real execution receipts are produced separately.
const successor = structuredClone(q); successor.version = '0.0.31';
successor.rejection_controls.result.actual_rejections = 6;
for (const run of successor.runs) {
  if (['scripts/test-canonical-host-sdk.mjs',currentHostQualificationScript(compiler.version)].includes(run.args.at(-1))) {
    run.args[run.args.length-1] = currentHostQualificationScript('0.0.31');
    run.result.native_parity = 'ad89b3431f9cc402bf09006dc9bc3846e98c09f38007dce7d3e7e1e4147833bb';
  }
  if (run.args.at(-1) === 'scripts/test-canonical-host-import-demand.mjs') run.args[run.args.length-1] = currentImportDemandQualificationScript('0.0.31');
  if (run.args.at(-1) === 'scripts/test-canonical-checked-results.mjs') run.args[run.args.length-1] = 'scripts/test-canonical-checked-results-v031.mjs';
  if (run.args.at(-1) === 'scripts/test-current-lib-api-v021.mjs') {
    run.result.provider = '4.12.0-candidate.1';
    run.result.provider_sha256 = '8231aba425ef1bb0aa07a760ff4c77917e247382ef73a41408db6b6b1cb40b1e';
    run.result.collection_capacity = Object.fromEntries(['sidecar', 'embedded', 'global'].map(name => [
      name, {strings: [96, 97, 128, 129, 10000, 7], records: [96, 97, 128, 129, 10000, 7]}
    ]));
  }
  if (run.args.at(-1) === 'scripts/test-current-string-support.mjs') {
    run.args[run.args.length-1] = 'scripts/test-current-string-support-v031.mjs';
    run.result.CoreLib_sha256 = '8231aba425ef1bb0aa07a760ff4c77917e247382ef73a41408db6b6b1cb40b1e';
    if (run.engine !== 'bun') {
      run.result.Guest_calls = 584; run.result.explicit_host_limit_rejected = true;
      run.result.large_input_bytes = [131072,262144,524288,1048576,1200000,1500000];
    }
  }
}
const checkSuccessor = value => assertCompilerQualification(value, '0.0.31', compiler.compiler.sha256, hash(read('current/compiler-release.json')));
assert.equal(checkSuccessor(successor), true);
for (const update of [
  managed => delete managed.collection_capacity,
  managed => managed.collection_capacity.embedded.records.pop()
]) {
  const incomplete = structuredClone(successor);
  const managed = incomplete.runs.find(r => r.engine === 'node' && r.args.at(-1) === 'scripts/test-current-lib-api-v021.mjs');
  update(managed.result);
  assert.throws(() => checkSuccessor(incomplete));
}
const badSuccessor = structuredClone(successor);
badSuccessor.runs.find(r=>r.engine==='node' && r.args.at(-1)==='scripts/test-current-string-support-v031.mjs').result.large_input_bytes.pop();
assert.throws(()=>checkSuccessor(badSuccessor));
const badHostSuccessor = structuredClone(successor);
badHostSuccessor.runs.find(r=>r.engine==='node' && r.args.at(-1)==='scripts/test-canonical-host-sdk-v031.mjs').result.native_parity = '91209ccc10ac3e2d7864498492164838b2d966f4116cbfa3c6d12befe9333af1';
assert.throws(()=>checkSuccessor(badHostSuccessor));

// Validator control only. Keep the sealed Host profile independent of the
// default managed CoreLib carrier, with each receipt pinned to its own bytes.
if (compiler.version === '0.0.35') {
  const next = structuredClone(q);
  const newerManifest = structuredClone(compiler);
  next.version = newerManifest.version = '0.0.36';
  next.rejection_controls.result.actual_rejections = 6;
  const provider = newerManifest.artifacts.find(row => row.path === 'current/lib_core.wasm');
  provider.sha256 = hash('successor-provider-control');
  const manifestBytes = Buffer.from(JSON.stringify(newerManifest));
  next.product_manifest_sha256 = hash(manifestBytes);
  const verifyNext = (receipt, bytes = manifestBytes) =>
    assertCompilerQualification(receipt, next.version, compiler.compiler.sha256, next.product_manifest_sha256, bytes);
  const managed = next.runs.filter(run => run.args.at(-1) === 'scripts/test-current-lib-api-v021.mjs');
  for (const { result } of managed) {
    result.provider = result.abi_namespace;
    result.provider_sha256 = provider.sha256;
  }
  assert.equal(verifyNext(next), true);
  assert.throws(() => verifyNext(next, compilerManifest), /compiler manifest identity/);
  assert.throws(() => assertCompilerQualification(next, next.version, compiler.compiler.sha256, next.product_manifest_sha256),
    /requires the exact compiler manifest/);
  managed[0].result.provider_sha256 = compiler.artifacts.find(row => row.path === 'current/lib_core.wasm').sha256;
  assert.throws(() => verifyNext(next), /qualified CoreLib must match/);
}

assert.equal(usesCurrentProductV3('0.0.20'), false);
for(const p of ['scripts/update-current-corelib.mjs','scripts/corelib-abi.mjs','scripts/test-current-string-support-v031.mjs','scripts/test-canonical-checked-results-v031.mjs','scripts/test-canonical-host-sdk-v031.mjs','scripts/test-canonical-host-import-demand-v031.mjs']) {
  assert.equal(currentV3ProductInputsForVersion('0.0.30').includes(p),false);
  assert.equal(currentV3ProductInputsForVersion('0.0.31').includes(p),true);
}
for (const version of ['0.0.21', '0.0.22', '0.0.23', '0.0.100']) {
  assert.equal(usesCurrentProductV3(version), true);
  const path = currentCompatibilityPath(version);
  assert.equal(path, `compatibility/core-artifacts-v0${version.split('.')[2]}.json`);
  const paths = currentV3ProductInputsForVersion(version);
  assert.ok(paths.includes(path));
  assert.deepEqual(paths.filter(p => /^compatibility\/core-artifacts-v0[0-9]+\.json$/.test(p)), [path]);
}
assert.equal(requiresPrivateHelperQualification('0.0.22'), false);
assert.equal(requiresPrivateHelperQualification('0.0.23'), true);
assert.equal(requiresCanonicalHostQualification('0.0.23'), false);
assert.equal(requiresCanonicalHostQualification('0.0.24'), true);
assert.equal(requiresIfBranchScopeQualification('0.0.24'), false);
assert.equal(requiresIfBranchScopeQualification('0.0.25'), true);
assert.equal(requiresUnitResultMatchQualification('0.0.27'), false);
assert.equal(requiresUnitResultMatchQualification('0.0.28'), true);
assert.equal(currentHostQualificationScript('0.0.30'),'scripts/test-canonical-host-sdk.mjs');
assert.equal(currentHostQualificationScript('0.0.31'),'scripts/test-canonical-host-sdk-v031.mjs');
assert.equal(currentImportDemandQualificationScript('0.0.30'),'scripts/test-canonical-host-import-demand.mjs');
assert.equal(currentImportDemandQualificationScript('0.0.31'),'scripts/test-canonical-host-import-demand-v031.mjs');
assert.equal(currentCheckedQualificationScript('0.0.30'),'scripts/test-canonical-checked-results.mjs');
assert.equal(currentCheckedQualificationScript('0.0.31'),'scripts/test-canonical-checked-results-v031.mjs');
assert.equal(requiresCanonicalCheckedResultsQualification('0.0.28'), false);
assert.equal(requiresCanonicalCheckedResultsQualification('0.0.29'), true);
assert.equal(requiresStringStorageQualification('0.0.29'),false);assert.equal(requiresStringStorageQualification('0.0.30'),true);
assert.equal(currentStringQualificationScript('0.0.30'),'scripts/test-current-string-support.mjs');
assert.equal(currentStringQualificationScript('0.0.31'),'scripts/test-current-string-support-v031.mjs');
let rejected = 0;
for (const version of ['0.0.023', '0.0.23-dev.1', '../23', '0.1.0', '0.0.9007199254740992', null]) {
  assert.throws(() => usesCurrentProductV3(version)); rejected++;
}
const mutations = [
  x => x.runs.find(r => r.args.at(-1) === currentHostQualificationScript(compiler.version)).result.native_parity = '0'.repeat(64),
  x => x.runs.find(r => r.args.at(-1) === 'scripts/test-current-lib-api-v021.mjs').result.provider = '4.9.0',
  x => x.runs.pop(),
  x => x.runs.splice(x.runs.findIndex(r => r.args.at(-1) === 'scripts/test-current-private-helpers.mjs'), 1),
  x => x.runs[3] = structuredClone(x.runs[0]),
  x => x.runs[3].engine = 'other',
  x => x.runs[3].result.guest_calls--,
  x => x.runs[3].result.long_helper_terms--,
  x => x.runs[3].result.invalid_sources_rejected--,
  x => x.runs[3].result.selected_guest_trap = false,
  x => x.runs[3].result.healthy_after_rejections = false,
  x => x.runs[3].result.imports = 1,
  x => x.runs[3].exit_code = 1,
  x => x.runs[2].result.boolean_numeric_rejections--,
  x => x.runs[1].result.consumer_calls--,
  x => x.runs[0].result.execution_oracles--,
  x => x.runs[1].version = 'different',
  x => x.compiler_sha256 = '0'.repeat(64),
  x => x.product_manifest_sha256 = '0'.repeat(64),
  x => x.version = '0.0.22',
  x => x.source_free = false,
  x => x.compiler_private_source_present = true,
  x => x.rejection_controls.result.restored = false,
  x => x.private_helper_guest_calls--,
  x => x.boolean_conditional_calls--
];
if(requiresUnitResultMatchQualification(compiler.version)){mutations.push(x=>x.runs.find(r=>r.args.at(-1)==='scripts/test-unit-result-match.mjs').result.guest_calls--);mutations.push(x=>x.runs.find(r=>r.args.at(-1)==='scripts/test-unit-result-match.mjs').result.live_handles=1);}
if(requiresCanonicalCheckedResultsQualification(compiler.version)){mutations.push(x=>x.runs.find(r=>r.args.at(-1)===currentCheckedQualificationScript(compiler.version)).result.guest_calls--);mutations.push(x=>x.runs.find(r=>r.args.at(-1)===currentCheckedQualificationScript(compiler.version)).result.pending_counters_zero=0);}
if(requiresStringStorageQualification(compiler.version)){mutations.push(x=>x.runs.find(r=>r.args.at(-1)===currentStringQualificationScript(compiler.version)).result.Guest_calls--);mutations.push(x=>x.runs.find(r=>r.args.at(-1)===currentStringQualificationScript(compiler.version)).result.CoreLib_sha256='0'.repeat(64));}
for (const mutate of mutations) {const changed = structuredClone(q); mutate(changed); assert.throws(() => check(changed)); rejected++;}
// Schema compatibility fixture, never written as historical execution evidence.
const legacy = structuredClone(q); legacy.version = '0.0.22';
legacy.rejection_controls.result.actual_rejections = 6;
const successorOnlyTests = new Set([
  currentStringQualificationScript(compiler.version), currentCheckedQualificationScript(compiler.version),
  currentHostQualificationScript(compiler.version), currentImportDemandQualificationScript(compiler.version),
  'scripts/test-unit-result-match.mjs', 'scripts/test-current-private-helpers.mjs', 'scripts/test-if-branch-scope.mjs'
]);
legacy.runs = legacy.runs.filter(r => !successorOnlyTests.has(r.args.at(-1)));
for (const r of legacy.runs.filter(r => r.args.at(-1) === 'scripts/test-current-lib-api-v021.mjs')) r.result.provider = '4.9.0';
assert.equal(assertCompilerQualification(legacy, '0.0.22', compiler.compiler.sha256, hash(read('current/compiler-release.json'))), true);
console.log(JSON.stringify({accepted:true, actual_current_receipt:true, legacy_schema_fixture:true, rejections:rejected, whole_product_admission:false}));
