import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { currentProductReader } from './current-lib-release-v3.mjs';
import { pinnedStdInstallCatalog } from './std-replacement-overlay.mjs';
import { currentStringQualificationScript } from './current-release-version.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const quickstart = JSON.parse(readFileSync(new URL('../agent-quickstart.json', import.meta.url), 'utf8'));
assert.equal(quickstart.schema, 'wasmc.agent-quickstart/v1');
assert.deepEqual(Object.keys(quickstart.routes), [
  'license-policy',
  'release-orientation',
  'release-lib-route-readiness',
  'position-aware-capability-negative',
  'producer-release-u64-delta',
  'ordinary-source-positive',
  'release-state-separation',
  'dynamic-client-gateway',
  'library-first-selection',
  'host-authority-boundary'
]);
assert.equal(quickstart.routes['license-policy'].authority_file,'license-policy.json');
assert.equal(quickstart.routes['license-policy'].check_command,'node scripts/validate-license-policy.mjs');
assert.match(quickstart.routes['license-policy'].decision,/non-commercial research only/);
const hash = path => createHash('sha256').update(readFileSync(new URL(`../${path}`, import.meta.url))).digest('hex');
const readProduct = currentProductReader(root);
const {catalog,replacingStd}=pinnedStdInstallCatalog(readProduct('catalog/libs-current-v2.json'),readProduct);
const std=catalog.packages.find(row=>row.id==='wasmc-std');
assert.equal(hash('current/wasmc_compiler.wasm'), quickstart.routes['release-orientation'].compiler.sha256);
assert.equal(hash(std.root+'/artifact.wasm'), quickstart.routes['library-first-selection'].artifact_sha256);
assert.equal(hash('catalog/libs-current-v2.json'), quickstart.routes['library-first-selection'].catalog_sha256);
assert.equal(quickstart.routes['library-first-selection'].catalog_path,'catalog/libs-current-v2.json');
assert.equal(quickstart.routes['library-first-selection'].catalog_snapshot_carried_forward,false);
assert.equal(quickstart.routes['library-first-selection'].exact_report.companion_sha256,hash('current/lib_core.wasm'));
assert.equal(quickstart.routes['library-first-selection'].exact_report.import_module,'wasmc:lib/wasmc.lib_managed_object_heap@4.9.0');
assert.match(quickstart.routes['library-first-selection'].exact_report.instruction,/byte-for-byte/);
assert.match(quickstart.routes['library-first-selection'].final_answer_policy,/Do not reproduce command arguments/);
assert.match(quickstart.routes['library-first-selection'].final_answer_policy,/catalog_sha256/);
assert.match(quickstart.routes['library-first-selection'].resolve,/--manifest-sha256 [0-9a-f]{64} --root-inventory-sha256 [0-9a-f]{64}/);
const run = script => {
  const result = spawnSync(process.execPath, [script], { cwd: root, encoding: 'utf8' });
  assert.equal(result.status, 0, result.stderr);
  const report = JSON.parse(result.stdout.trim());
  assert.equal(report.accepted, true);
  return report;
};
const resolveArgs=quickstart.routes['library-first-selection'].resolve.split(' ').slice(1);
const resolved=spawnSync(process.execPath,resolveArgs,{cwd:root,encoding:'utf8'});
assert.equal(resolved.status,0,resolved.stderr);
const lock=JSON.parse(resolved.stdout);
assert.equal(lock.schema,'wasmc.public-lib-lock/v2');
assert.equal(lock.id,'wasmc-std');assert.equal(lock.version,std.version);
assert.equal(lock.catalog_sha256,quickstart.routes['library-first-selection'].catalog_sha256);
assert.equal(lock.manifest_sha256,quickstart.routes['library-first-selection'].exact_report.manifest_sha256);
assert.equal(lock.root_inventory_sha256,quickstart.routes['library-first-selection'].exact_report.root_inventory_sha256);
const facts=quickstart.routes['library-first-selection'].verification_facts;
assert.equal(lock.verified,true);
assert.equal(lock.authority_granted,false);
assert.equal(lock.engine_admission,'separate');
for(const field of ['verified','authority_granted','engine_admission'])assert.equal(facts.resolve[field],lock[field]);
assert.deepEqual(quickstart.routes['library-first-selection'].required_additional_reads,['release.json','channels/prod.json']);
for(const file of quickstart.routes['library-first-selection'].required_additional_reads)JSON.parse(readFileSync(new URL(`../${file}`,import.meta.url),'utf8'));
const pair = run('examples/agent-quickstart/run-pair.mjs');
assert.equal(pair.core_sha256, quickstart.routes['ordinary-source-positive'].result.core_sha256);
assert.deepEqual(pair.result, [1, 1]);
const text = catalog.packages.find(row => row.id === 'wasmc-text');
const compiler = JSON.parse(readFileSync(new URL('../current/compiler-release.json', import.meta.url)));
const agentDoc = readFileSync(new URL('../AGENTS.md', import.meta.url), 'utf8');
const stringCheck = currentStringQualificationScript(compiler.version);
assert.ok(agentDoc.includes('`node ' + stringCheck + '`'), 'public string command differs from current qualification');
const stringProfile = JSON.parse(readFileSync(new URL('../examples/current/string-support-v2/profile.json', import.meta.url)));
assert.equal(stringProfile.Root.path, text.root + '/lib.json');
const string = run(stringCheck);
assert.equal(string.compiler_sha256, compiler.compiler.sha256);
assert.ok(string.Guest_calls > 0 ||
  (string.host === 'bun' && string.execution_profile === 'compiler-frames-only'),
  'public string command did not prove its announced engine profile');
const base64 = run('examples/base64/run.mjs');
assert.equal(base64.artifact_sha256, quickstart.routes['library-first-selection'].artifact_sha256);
assert.equal(base64.import_module,quickstart.routes['library-first-selection'].exact_report.import_module);
assert.equal(base64.encoded_utf8, 'YWJj');
assert.equal(base64.decoded_utf8, 'abc');
assert.equal(base64.installed_root_verified,false);
assert.equal(facts.behavior.installed_root_verified,base64.installed_root_verified);
const delta = quickstart.routes['producer-release-u64-delta'];
assert.equal(delta.producer.commit, '566eff42d0f4e4680c5ddd60c6584a9d8ff8e9f4');
assert.equal(delta.producer.implementation_commit, '94328ed760f93bf24b595a71facdcc773d43b762');
assert.equal(delta.producer.implemented, true);
assert.match(delta.answer_opening, /both support ordinary-source u64/);
assert.equal(delta.release_product.version,'v'+JSON.parse(readFileSync(new URL('../current/compiler-release.json',import.meta.url))).version);
assert.equal(delta.release_product.ordinary_source_u64,'supported');
assert.equal(delta.release_product.lifecycle_authority,'release.json');
assert.match(delta.char, /not implemented/);
assert.match(quickstart.routes['release-orientation'].final_answer_policy,/agent-release-orientation\.json/);
const telemetry=quickstart.routes['release-state-separation'];
assert.equal(telemetry.exact_report.identity,'wasmc-system-telemetry@0.0.1');
assert.equal(telemetry.exact_report.stop_reason,'wasmc-source-direct-resource-methods');
assert.match(telemetry.exact_report.instruction,/First copy exact_report\.identity and exact_report\.stop_reason byte-for-byte once/);
assert.match(telemetry.exact_report.instruction,/Never output a field name as a substitute for its value/);
assert.match(quickstart.rule,/refer to its field name/);
const routeReadiness=quickstart.routes['release-lib-route-readiness'];
const routeReadinessAuthority=JSON.parse(readFileSync(new URL('../release-lib-route-readiness.json',import.meta.url),'utf8'));
assert.equal(routeReadinessAuthority.schema,'wasmc.release-lib-route-readiness/v1');
assert.equal(routeReadiness.authority_file,'release-lib-route-readiness.json');
assert.deepEqual(routeReadiness.product,routeReadinessAuthority.product);
assert.deepEqual(routeReadiness.lifecycle_authority,routeReadinessAuthority.lifecycle_authority);
assert.deepEqual(routeReadiness.active_search,routeReadinessAuthority.active_search);
assert.equal(routeReadiness.valid_resolution_count,routeReadinessAuthority.valid_resolution_count);
assert.equal(routeReadiness.only_valid_closure,routeReadinessAuthority.only_valid_closure);
assert.equal(typeof routeReadiness.product.formal_release_ready,'boolean');
if (replacingStd) {
  const index = JSON.parse(readProduct(catalog.index.path));
  assert.equal(hash(catalog.index.path), catalog.index.sha256);
  assert.equal(routeReadiness.product.package_routes, catalog.packages.length);
  assert.equal(routeReadiness.product.api_routes, index.packages.reduce((count, row) => count + row.apis.length, 0));
} else {
  assert.equal(routeReadiness.product.package_routes,['0.0.33','0.0.34','0.0.35'].includes(catalog.version)?44:43);
  assert.equal(routeReadiness.product.api_routes,['0.0.33','0.0.34','0.0.35'].includes(catalog.version)?326:['0.0.31','0.0.32'].includes(catalog.version)?289:277);
}
assert.equal(routeReadiness.product.formal_release_ready,routeReadiness.product.blocking_conditions.length===0);
assert.equal(routeReadiness.product.candidate_extras,0);
assert.ok(Array.isArray(routeReadiness.product.blocking_conditions));
assert.equal(routeReadiness.active_search.identity,`wasmc:lib-search@${catalog.packages.find(row=>row.id==='wasmc-lib-search').version}`);
assert.equal(routeReadiness.valid_resolution_count,1);
assert.match(routeReadiness.only_valid_closure,/read the channel authorities/);
assert(routeReadiness.forbidden_shortcuts.some(row=>row.includes('treat admission as release')));
console.log(JSON.stringify({ accepted: true, schema: quickstart.schema, routes: Object.keys(quickstart.routes).length, pair, base64, route_readiness:{formal_release_ready:routeReadiness.product.formal_release_ready,candidate_extras:0,lifecycle_authority:'release.json'} }));
