import { spawn, execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, writeFileSync, appendFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
import { compilerDeliveryReceiptPath, requiresCheckedChunkAdmission } from './current-release-version.mjs';

const root=fileURLToPath(new URL('../',import.meta.url));
const js=(runtime,script,args=[],permissions=[])=>({command:runtime,args:runtime==='deno'?['run',...permissions,script,...args]:[script,...args]});
function currentProductControls() {
  const catalogBytes=readFileSync(join(root,'catalog/libs-current-v2.json')),catalog=JSON.parse(catalogBytes);
  const cohort=readFileSync(join(root,catalog.cohort.path));
  if(cohort.length!==catalog.cohort.bytes||createHash('sha256').update(cohort).digest('hex')!==catalog.cohort.sha256)throw Error('CI current cohort identity drift');
  const schema=JSON.parse(cohort).schema;
  const stdReplacement=schema==='wasmc.std-replacement-overlay-cohort/v1';
  if(stdReplacement||['wasmc.json-overlay-cohort/v1','wasmc.json-derived-overlay-cohort/v1','wasmc.crypto-additive-overlay-cohort/v1'].includes(schema)){
    if(!/^\d+\.\d+\.\d+$/.test(catalog.version??''))throw Error('CI overlay version rejected');
    const candidate=JSON.parse(readFileSync(join(root,`channels/candidates/${catalog.version}.json`)));
    const digest=createHash('sha256').update(catalogBytes).digest('hex');
    if(candidate.schema!=='wasmc.release-product-candidate/v3'||candidate.version!==catalog.version||candidate.current_catalog?.path!=='catalog/libs-current-v2.json'||candidate.current_catalog.sha256!==digest)throw Error('CI overlay candidate catalog identity drift');
    return {product:'scripts/test-json-overlay-product-ci-v1.mjs',license:'scripts/test-json-overlay-product-ci-v1.mjs',
      catalog:digest,overlayNotices:stdReplacement?'std-replacement-declared-notice-bytes':'json-overlay-declared-notice-bytes',
      memoryBrowserDiscovery:!!candidate.current_release_closure?.browser_sdk?.deliveries,
      stdReplacement,jsonDerived:schema==='wasmc.json-derived-overlay-cohort/v1',cryptoAdditive:schema==='wasmc.crypto-additive-overlay-cohort/v1'};
  }
  if(schema==='wasmc.mixed-current-cohort/v1'){
    const policy=JSON.parse(readFileSync(join(root,'catalog/current-mixed-license-policy-v1.json')));
    if(policy.schema!=='wasmc.current-license-policy/mixed-v1'||policy.catalog_sha256!==createHash('sha256').update(catalogBytes).digest('hex'))throw Error('CI mixed catalog identity drift');
    return {product:'scripts/test-current-product-mixed-v1.mjs',license:'scripts/test-current-license-policy-mixed-v1.mjs',catalog:policy.catalog_sha256};
  }
  if(schema!=='wasmc.public-current-refresh-cohort/v2')return {
    product:'scripts/test-current-product-v3.mjs',license:'scripts/test-current-license-policy-v3.mjs',
    catalog:'e12684efb3e475ad551eddabda12bc4c196f19edb48e7ace9069fda1ef5e7871'};
  const policy=JSON.parse(readFileSync(join(root,'catalog/current-v4-license-policy.json')));
  if(policy.schema!=='wasmc.current-license-policy/v2'||policy.catalog_sha256!==createHash('sha256').update(catalogBytes).digest('hex'))throw Error('CI v4 catalog identity drift');
  return {product:'scripts/test-current-product-v4.mjs',license:'scripts/test-current-license-policy-v4.mjs',catalog:policy.catalog_sha256};
}

export function compilerCarrierCheck(version,runtime='node') {
  const parts=version?.split('.').map(Number);
  return parts&&(parts[0]>0||parts[1]>0||parts[2]>=31)
    ?{id:'current-compiler-byte-boundary',...js(runtime,'scripts/test-current-compiler-byte-boundary-v031.mjs',[],['--allow-read','--allow-write','--allow-run=node','--allow-env=TMPDIR,TMP,TEMP,NODE_V8_COVERAGE,PATH'])}:null;
}
export function canonicalHostCapacityCheck(version,runtime='node') {
  const parts=version?.split('.').map(Number);
  return parts&&(parts[0]>0||parts[1]>0||parts[2]>=31)
    ?{id:'canonical-host-source-capacity',...js(runtime,'scripts/test-canonical-host-capacity-v031.mjs',[],['--allow-read'])}:null;
}
export function checkedChunkAdmissionCheck(version,runtime='node') {
  return requiresCheckedChunkAdmission(version)
    ?{id:'checked-chunk-admission-contract',...js(runtime,'scripts/test-checked-chunk-admission-v031.mjs',[],['--allow-read'])}:null;
}
export function suiteCases(family,runtime='node',mirror='github') {
  if(!['node','bun','deno'].includes(runtime)||!['github','jsdelivr'].includes(mirror))throw Error('invalid CI matrix');
  const item=(id,script,args=[],permissions=['--allow-read'])=>({id,...js(runtime,script,args,permissions)});
  const fixturePermissions=['--allow-read','--allow-write','--allow-env=TMPDIR,TMP,TEMP'];
  const current=['integrity','candidate'].includes(family)?currentProductControls():null;
  const mixedModuleChecks=current?.product==='scripts/test-current-product-mixed-v1.mjs'
    ?[item('product-module-import-closure','scripts/test-product-module-imports-v1.mjs')]:[];
  const overlayRouting=current?.stdReplacement||current?.jsonDerived?
    [item(current.stdReplacement?'std-replacement-ci-routing':'json-derived-ci-routing','scripts/test-ci-json-derived-routing-v1.mjs',[],fixturePermissions)]:[];
  const noticeCheck=current?
    item(current.overlayNotices??'current-original-license-reopen-negatives',current.license,
      current.overlayNotices?['--product','.', '--catalog-sha256',current.catalog,'--mode','notices']:[]):null;
  if(family==='compatibility')return [
    item('core-feature-probes-and-negatives','scripts/test-core-compatibility.mjs'),
    item('catalog-exact-resolution','scripts/test-lib-catalog.mjs',[],fixturePermissions),
    item('install-no-clobber-and-faults','scripts/test-lib-install.mjs',[],fixturePermissions),
    item('compiler-expression-only','scripts/validate-current.mjs',['--compile-only'],['--allow-read','--allow-write','--allow-run','--allow-env'])
  ];
  const deliveryPath=current && compilerDeliveryReceiptPath(
    JSON.parse(readFileSync(join(root,'current/compiler-release.json'))).version);
  const delivery=deliveryPath
    ?[item('compiler-optimized-gzip-delivery','scripts/test-compiler-delivery.mjs',['current',deliveryPath.slice('current/'.length)],['--allow-read','--allow-net=127.0.0.1'])]:[];
  if(family==='integrity')return [
    ...delivery,
    ...mixedModuleChecks,
    ...[checkedChunkAdmissionCheck(JSON.parse(readFileSync(join(root,'catalog/libs-current-v2.json'))).version,runtime)].filter(Boolean),
    ...overlayRouting,
    ...(current.cryptoAdditive?[item('crypto-additive-catalog-negatives','scripts/test-crypto-additive-overlay-v1.mjs'),
      item('canonical-host-crypto-ordinary-source','scripts/test-canonical-host-crypto-v033.mjs',runtime==='bun'?['--compiler-only']:[])]:[]),
    item('library-first-teaching-and-routes','scripts/test-library-first.mjs'),
    item('current-lib-search-complete-index-regression','examples/lib-search/run.mjs'),
    item('live-agent-trace-evaluator','scripts/test-live-agent-trace-evaluation-v1.mjs'),
    item('fresh-pi-two-model-cohort-contract','scripts/test-fresh-agent-learning-v1.mjs'),
    item('pi-pre-release-candidate-binding-contract','scripts/test-pi-pre-release-gate-v1.mjs'),
    item('agent-quickstart-execution','scripts/test-agent-quickstart.mjs'),
    item('lib-ecosystem-control-plane','scripts/lib-ecosystem-control-plane.mjs',['--check']),
    item('lib-route-release-closure','scripts/lib-route-closure.mjs',['--check']),
    item('lib-route-release-closure-negatives','scripts/test-lib-route-closure.mjs'),
    item('sdk-agent-routing','scripts/validate-sdk-agent-routes.mjs'),
    item('release-channel-promotion-negatives','scripts/test-release-channel.mjs'),
    item('current-release-version-and-qualification-contract','scripts/test-current-release-version.mjs'),
    item('current-complete-product-reopen-negatives',current.product,['--product','.', '--catalog-sha256',current.catalog,'--out','target/ci/current-product-controls'],fixturePermissions),
    noticeCheck,
    item('release-product-identity','scripts/current-release-identity.mjs'),
    item('release-surface-model','scripts/validate-release-surfaces.mjs'),
    item('same-platform-performance-baseline','scripts/test-performance-baseline.mjs'),
    item('ci-reporting-failure-controls','scripts/test-ci-reporting.mjs'),
    {id:'maintainer-integrity-lib-agent-contracts',command:'bash',args:['scripts/validate-maintainer.sh']},
    item('agent-start-execution','examples/agent-start/run.mjs'),
    item('deterministic-fresh-agent-regression','scripts/wasmc-fresh-agent-evaluation-v0.mjs',['--release-root','.', '--json-out','target/ci/fresh-agent.json'])
  ];
  if(family==='candidate')return [
    ...delivery,
    ...[compilerCarrierCheck(JSON.parse(readFileSync(join(root,'catalog/libs-current-v2.json'))).version,runtime)].filter(Boolean),
    ...[canonicalHostCapacityCheck(JSON.parse(readFileSync(join(root,'catalog/libs-current-v2.json'))).version,runtime)].filter(Boolean),
    ...[checkedChunkAdmissionCheck(JSON.parse(readFileSync(join(root,'catalog/libs-current-v2.json'))).version,runtime)].filter(Boolean),
    ...mixedModuleChecks,
    ...overlayRouting,
    ...(current.cryptoAdditive?[item('crypto-additive-catalog-negatives','scripts/test-crypto-additive-overlay-v1.mjs'),
      item('canonical-host-crypto-ordinary-source','scripts/test-canonical-host-crypto-v033.mjs',runtime==='bun'?['--compiler-only']:[])]:[]),
    item('current-v3-product-identity','scripts/current-release-identity.mjs'),
    ...(current.memoryBrowserDiscovery
      ? [item('resident-memory-delivery-discovery','scripts/test-memory-browser-sdk.mjs')] : []),
    item('current-complete-product-reopen-negatives',current.product,['--product','.', '--catalog-sha256',current.catalog,'--out','target/ci/current-product-controls'],fixturePermissions),
    noticeCheck,
    item('library-first-teaching-and-routes','scripts/test-library-first.mjs'),
    item('live-agent-trace-evaluator','scripts/test-live-agent-trace-evaluation-v1.mjs'),
    item('fresh-pi-two-model-cohort-contract','scripts/test-fresh-agent-learning-v1.mjs'),
    item('pi-pre-release-candidate-binding-contract','scripts/test-pi-pre-release-gate-v1.mjs'),
    item('agent-quickstart-execution','scripts/test-agent-quickstart.mjs'),
    item('candidate-release-surface-model','scripts/validate-release-surfaces.mjs'),
    item('candidate-agent-guidance','scripts/test-agent-guidance.mjs'),
    item('sdk-agent-routing','scripts/validate-sdk-agent-routes.mjs'),
    item('lib-route-release-closure-negatives','scripts/test-lib-route-closure.mjs'),
    item('release-channel-promotion-negatives','scripts/test-release-channel.mjs'),
    item('current-release-version-and-qualification-contract','scripts/test-current-release-version.mjs'),
    item('agent-start-execution','examples/agent-start/run.mjs')
  ];
  if(family==='runtime')return [
    {id:'source-free-archive-deployment',command:'bash',args:['scripts/validate-source-free-runtime.sh',runtime]},
    item('core-full-artifact-admission','scripts/check-core-compatibility.mjs'),
    item('core-feature-probes-and-negatives','scripts/test-core-compatibility.mjs'),
    item('catalog-exact-resolution','scripts/test-lib-catalog.mjs',[],fixturePermissions),
    item('install-no-clobber-and-faults','scripts/test-lib-install.mjs',[],fixturePermissions),
    item('fresh-mirror-install-and-paired-execution','scripts/validate-lib-install.mjs',[mirror],[...fixturePermissions,'--allow-run']),
    item('compiler-and-managed-regression','scripts/validate-current.mjs',[],['--allow-read','--allow-write','--allow-run','--allow-env']),
    item('standard-wasmc-rust-paired-execution','examples/current/standard.mjs')
  ];
  if(family==='security')return [
    item('credential-deleted-unknown-carrier-negatives','scripts/test-credential-scan.mjs'),
    item('credential-all-reachable-history','scripts/scan-reachable-credentials.mjs',['.'])
  ];
  if(family==='rust')return [
    {id:'lib-package-contracts',command:'node',args:['scripts/validate-libs.mjs']},
    {id:'wasmtime-component-consumer-tests',command:'cargo',args:['test','--locked','--release'],cwd:join(root,'examples/lib-search/rust'),timeoutMs:1200000},
    {id:'wasmi-wasmtime-runtime-sdk-tests',command:'cargo',args:['test','--locked','--release','-p','wasmc-core-runtime'],timeoutMs:1200000},
    {id:'rust-generic-host-sdk-tests',command:'cargo',args:['test','--locked','--release','--manifest-path','sdk/wasmc-host/Cargo.toml'],timeoutMs:1200000},
    {id:'native-current-compiler-CLI-tests',command:'cargo',args:['test','--locked','--release','--manifest-path','sdk/wasmc-native-compiler/Cargo.toml'],timeoutMs:1200000},
    {id:'current-generated-Component-SDK-full-index-execution',command:'cargo',args:['run','--locked','--release'],cwd:join(root,'examples/lib-search/rust'),timeoutMs:300000}
  ];
  throw Error('unknown CI suite');
}

export function structuredObservation(stdout) {
  try{return JSON.parse(stdout.trim());}catch{}
  for(const line of stdout.trim().split('\n').reverse())try{return JSON.parse(line);}catch{}
  return null;
}
export async function runCase(test,logs) {
  const started=Date.now();let stdout='',stderr='',timedOut=false;
  const child=spawn(test.command,test.args,{cwd:test.cwd??root,env:process.env,stdio:['ignore','pipe','pipe']});
  const timer=setTimeout(()=>{timedOut=true;child.kill('SIGTERM');},test.timeoutMs??180000);
  const code=await new Promise(resolve=>{
    child.stdout.on('data',chunk=>stdout+=chunk);child.stderr.on('data',chunk=>stderr+=chunk);
    child.once('error',error=>{stderr+='\n'+error.message;resolve(null);});
    child.once('close',resolve);
  });
  clearTimeout(timer);
  writeFileSync(join(logs,test.id+'.stdout.log'),stdout);
  writeFileSync(join(logs,test.id+'.stderr.log'),stderr);
  const observation=structuredObservation(stdout);
  const accepted=code===0&&!timedOut&&observation?.accepted!==false;
  const rustSummaries=[...stdout.matchAll(/test result: (\w+)\. (\d+) passed; (\d+) failed; (\d+) ignored; (\d+) measured; (\d+) filtered out/g)].map(m=>({result:m[1],passed:+m[2],failed:+m[3],ignored:+m[4],measured:+m[5],filtered:+m[6]}));
  return {id:test.id,invocation:{command:test.command,args:test.args},accepted,exit_code:code,timed_out:timedOut,elapsed_ms:Date.now()-started,observation,rust_test_summaries:rustSummaries};
}
function escapeCell(value){return String(value).replaceAll('|','\\|').replaceAll('\n',' ');}
export function renderSuite(report) {
  return `## ${escapeCell(report.label)}\n\nSource: \`${report.source_commit}\`; ${report.platform}/${report.arch}.\n\n| Test | Result | ms |\n|---|---|---:|\n`+report.tests.map(t=>`| ${escapeCell(t.id)} | ${t.accepted?'PASS':'FAIL'} | ${t.elapsed_ms} |`).join('\n')+'\n\nResults are scoped behavioral evidence, not source-line coverage. Expected rejection tests count as PASS only when their assertions succeed.\n';
}
async function main() {
  const [family,runtime='node',mirror='github']=process.argv.slice(2);
  const label=process.env.WASMC_CI_LABEL??`${family}-${runtime}-${mirror}`;
  if(!/^[a-zA-Z0-9_.-]{1,100}$/.test(label))throw Error('invalid CI report label');
  const logs=join(root,'target/ci',label);mkdirSync(logs,{recursive:true});
  const report={schema:'wasmc.public-ci-suite/v1',label,family,runtime,mirror,source_commit:execFileSync('git',['rev-parse','HEAD'],{cwd:root,encoding:'utf8'}).trim(),dirty:!!execFileSync('git',['status','--porcelain'],{cwd:root,encoding:'utf8'}).trim(),platform:process.platform,arch:process.arch,compiler_sha256:createHash('sha256').update(readFileSync(join(root,'current/wasmc_compiler.wasm'))).digest('hex'),runtime_version:null,tests:[],accepted:false};
  try {
    report.runtime_version=execFileSync(runtime,['--version'],{encoding:'utf8'}).trim();
    if(family==='rust')report.rust_toolchain={rustc:execFileSync('rustc',['--version'],{encoding:'utf8'}).trim(),cargo:execFileSync('cargo',['--version'],{encoding:'utf8'}).trim(),profile:'release',build_jobs:process.env.CARGO_BUILD_JOBS??null};
    if(process.env.GITHUB_ACTIONS==='true'&&report.dirty)throw Error('CI source is dirty');
    for(const test of suiteCases(family,runtime,mirror)) {
      const result=await runCase(test,logs);report.tests.push(result);
      console.log(`${result.accepted?'PASS':'FAIL'} ${result.id} (${result.elapsed_ms}ms)`);
    }
    report.accepted=report.tests.length>0&&report.tests.every(t=>t.accepted);
  }catch(error){report.error=error.message;}
  finally {
    writeFileSync(join(logs,'suite.json'),JSON.stringify(report,null,2)+'\n');
    const summary=renderSuite(report);writeFileSync(join(logs,'summary.md'),summary);
    if(process.env.GITHUB_STEP_SUMMARY)appendFileSync(process.env.GITHUB_STEP_SUMMARY,summary);
  }
  if(!report.accepted)process.exitCode=1;
}
if(process.argv[1]&&fileURLToPath(import.meta.url)===process.argv[1])await main();
