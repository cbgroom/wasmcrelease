#!/usr/bin/env node
import {admissibleCompilerSourceDiff} from './compiler-source-diff-policy.mjs';
import {verifyCompilerDelivery} from './compiler-delivery-integrity.mjs';
import {compilerDeliveryReceiptPath} from './current-release-version.mjs';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync,writeFileSync,readdirSync,lstatSync,existsSync} from 'node:fs';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
const root=fileURLToPath(new URL('../',import.meta.url));
const read=p=>readFileSync(resolve(root,p));
const sha=b=>createHash('sha256').update(b).digest('hex');
const json=p=>JSON.parse(read(p));
const put=(p,v)=>writeFileSync(resolve(root,p),JSON.stringify(v,null,2)+'\n');
const row=p=>{assert.ok(lstatSync(resolve(root,p)).isFile());const b=read(p);return{path:p,bytes:b.length,sha256:sha(b)};};
// Immutable standalone Lib bundles select their own pinned compiler tuple.
// They are historical artifacts, outside this current compiler inventory.
function walk(d=''){return readdirSync(resolve(root,d),{withFileTypes:true}).flatMap(e=>{
 if(['.git','target','.DS_Store'].includes(e.name)||(d===''&&e.name==='lib-releases'))return[];
 const p=d?d+'/'+e.name:e.name;assert.ok(!lstatSync(resolve(root,p)).isSymbolicLink(),p);
 return e.isDirectory()?walk(p):e.isFile()?[p]:[];
});}
const refresh=process.argv[2]==='--refresh';
const options={};
if(refresh){const args=process.argv.slice(3);assert.equal(args.length,14);
 for(let i=0;i<args.length;i+=2){assert.ok(!Object.hasOwn(options,args[i]));options[args[i]]=args[i+1];}
 for(const k of ['--compiler-sha256','--build-receipt-sha256','--cargo-lock-sha256','--standard-app-sha256'])assert.match(options[k]??'',/^[a-f0-9]{64}$/);
 assert.match(options['--source-commit']??'',/^[a-f0-9]{40}$/);assert.match(options['--version'],/^0\.0\.[0-9]+$/);assert.ok(options['--source-branch']);
}
const prior=refresh?null:json('current/compiler-release.json');
const productVersion=refresh?options['--version']:prior.version;assert.match(productVersion,/^0\.0\.[0-9]+$/);
const versionKey='v0'+productVersion.split('.')[2];
const deliveryPath=compilerDeliveryReceiptPath(productVersion);
const legacyMaxCompilerBytes=Number(productVersion.split('.')[2])<31 ? 2*1024*1024 : null;
const pin=refresh?options['--compiler-sha256']:prior.compiler.sha256;
const canonical=read('current/wasmc_compiler.wasm');
assert.equal(sha(canonical),pin);
if(legacyMaxCompilerBytes!==null)assert.ok(canonical.length<=legacyMaxCompilerBytes,'compiler exceeds historical byte budget');
// Canonical admission and the earlier measured build retain separate identities.
const custodyPath='current/source-build-custody-'+versionKey+'.json';
const custody=json(custodyPath),build=json(custody.actual_build_receipt.path),proof=json(custody.canonical_input_proof.path);
assert.equal(custody.schema,'wasmc.compiler-source-build-custody/v1');
for(const input of [custody.actual_build_receipt,custody.canonical_input_proof])assert.deepEqual(input,row(input.path));
assert.equal(sha(read(custodyPath)),refresh?options['--build-receipt-sha256']:prior.source_build_receipt_sha256);
assert.equal(proof.schema,'wasmc.compiler-canonical-input-custody/v1');
assert.equal(build.exit,0);
assert.equal(build.compiler_sha256,proof.compiler_sha256);
assert.equal(build.compiler_bytes,proof.compiler_bytes);
if(custody.postprocessing){
  assert.deepEqual(custody.postprocessing,row(deliveryPath));
  verifyCompilerDelivery(read,{bytes:build.compiler_bytes,sha256:build.compiler_sha256},{bytes:canonical.length,sha256:pin},deliveryPath);
}else{
  assert.equal(build.compiler_sha256,pin);
  assert.equal(build.compiler_bytes,canonical.length);
}
if(deliveryPath)assert.ok(custody.postprocessing,'optimized compiler custody is required');
assert.equal(proof.actual_build_receipt_sha256,custody.actual_build_receipt.sha256);
assert.equal(proof.actual_build_source,build.Source);assert.equal(proof.actual_build_tree,build.tree);
assert.equal(proof.canonical_source,refresh?options['--source-commit']:prior.source_commit);
assert.equal(proof.canonical_branch,refresh?options['--source-branch']:prior.source_branch);assert.equal(proof.canonical_branch,'master');
assert.equal(build.lock_sha256,refresh?options['--cargo-lock-sha256']:prior.cargo_lock_sha256);
assert.equal(proof.source_inputs.length,proof.source_input_count);assert.ok(proof.source_input_count>0);
assert.equal(new Set(proof.source_inputs.map(x=>x.path)).size,proof.source_input_count);
for(const input of proof.source_inputs){assert.match(input.sha256,/^[a-f0-9]{64}$/);assert.match(input.build_blob,/^[a-f0-9]{40}$/);assert.equal(input.build_blob,input.canonical_blob);}
assert.ok(admissibleCompilerSourceDiff(productVersion,proof.all_changed_paths,proof.source_inputs),'only non-input source governance differences are permitted');
assert.equal(proof.actual_compiler_dependencies_and_Cargo_inputs_equal,true);assert.equal(proof.tracked_non_governance_tree_equal,true);
assert.equal(proof.private_implementation_source_included,false);assert.equal(proof.new_builds,0);
const cm=new WebAssembly.Module(canonical);assert.deepEqual(WebAssembly.Module.imports(cm),[]);
for(const name of ['memory','wasmc_alloc','wasmc_compile','wasmc_output_ptr','wasmc_output_len','wasmc_error_ptr','wasmc_error_len','wasmc_clear'])assert.ok(WebAssembly.Module.exports(cm).some(e=>e.name===name));
const binaries=[],embeddings=[],libEmbeddings=[];const corePin=sha(read('current/lib_core.wasm'));
for(const p of walk()){
 if(p.endsWith('.wasm')){let m;const b=read(p);try{m=new WebAssembly.Module(b);}catch{continue;}
  if(WebAssembly.Module.exports(m).some(e=>e.name==='wasmc_compile')){assert.equal(sha(b),pin,'obsolete compiler '+p);binaries.push(p);}
 }else if(/\.(mjs|js)$/.test(p)){
  for(const m of read(p).toString().matchAll(/function decodeEmbeddedLib\(\) \{\s*const binary = atob\(\"([A-Za-z0-9+/=]+)\"\);/g)){assert.equal(sha(Buffer.from(m[1],'base64')),corePin,'obsolete CoreLib embedding '+p);libEmbeddings.push(p);}
  for(const m of read(p).toString().matchAll(/function decodeEmbeddedCompiler\(\) \{\s*const binary = atob\("([A-Za-z0-9+/=]+)"\);/g)){assert.equal(sha(Buffer.from(m[1],'base64')),pin,'obsolete embedding '+p);embeddings.push(p);}
 }
}
assert.deepEqual(binaries.sort(),['current/wasmc_compiler.wasm','runtime/wasmc-runtime-v0/compiler.wasm']);
assert.deepEqual(embeddings.sort(),['current/wasmc.global.js','current/wasmc.mjs','dist/wasmc.global.js']);assert.deepEqual(libEmbeddings.sort(),['current/wasmc.global.js','current/wasmc.mjs','dist/wasmc.global.js']);
if(refresh){
 const runtime=json('runtime/wasmc-runtime-v0/manifest.json');runtime.compiler.file={...row('runtime/wasmc-runtime-v0/compiler.wasm'),path:'compiler.wasm'};runtime.files['compiler.wasm']=runtime.compiler.file;put('runtime/wasmc-runtime-v0/manifest.json',runtime);
 const receipt=json('runtime/wasmc-runtime-v0/receipts/compiler-wasm.json');receipt.compiler=runtime.compiler.file;receipt.manifest={...row('runtime/wasmc-runtime-v0/manifest.json'),path:'manifest.json'};receipt.current_compiler_authority='../../../current/compiler-release.json';put('runtime/wasmc-runtime-v0/receipts/compiler-wasm.json',receipt);
 const descriptor=json('runtime/registry-v0/packages/wasmc-runtime/0.1.0-runtime-v0.json');descriptor.compiler={...descriptor.compiler,...runtime.compiler.file};descriptor.manifest=receipt.manifest;delete descriptor.source.package_report_sha256;descriptor.source.current_compiler_authority='current/compiler-release.json';put('runtime/registry-v0/packages/wasmc-runtime/0.1.0-runtime-v0.json',descriptor);
 const channel=json('runtime/registry-v0/channels/dev.json');for(const p of channel.packages)if(p.id==='wasmc:runtime'){p.compiler_sha256=pin;p.manifest_sha256=receipt.manifest.sha256;}put('runtime/registry-v0/channels/dev.json',channel);
 const paths=[...walk('current').filter(p=>!['current/compiler-release.json','current/qualification.json'].includes(p)),
 ...walk('dist'),...walk('package'),...walk('examples/current'),...walk('standard'),
 ...(Number(productVersion.split('.')[2])>=24?[...walk('examples/canonical-host'),'scripts/test-canonical-host-sdk.mjs','scripts/current-release-version.mjs']:[]),
 ...(Number(productVersion.split('.')[2])>=25?['scripts/test-if-branch-scope.mjs']:[]),
 ...(Number(productVersion.split('.')[2])>=26?['scripts/test-canonical-host-import-demand.mjs']:[]),
 ...(Number(productVersion.split('.')[2])>=27?['admission/checked-chunk-v0'+productVersion.split('.')[2]+'.json']:[]),
 ...(Number(productVersion.split('.')[2])>=28?['scripts/test-unit-result-match.mjs']:[]),
 ...(Number(productVersion.split('.')[2])>=29?['scripts/test-canonical-checked-results.mjs']:[]),
 ...(Number(productVersion.split('.')[2])>=31?['scripts/test-canonical-checked-results-v031.mjs','scripts/test-canonical-host-sdk-v031.mjs','scripts/test-canonical-host-import-demand-v031.mjs']:[]),
 ...(Number(productVersion.split('.')[2])>=30?['scripts/test-current-string-support.mjs']:[]),
 ...(Number(productVersion.split('.')[2])>=31?['scripts/test-current-string-support-v031.mjs']:[]),
 ...(Number(productVersion.split('.')[2])>=31?['scripts/compiler-source-diff-policy.mjs','scripts/test-compiler-source-diff-policy.mjs']:[]),
 ...(custody.postprocessing?['scripts/compiler-delivery-integrity.mjs','scripts/prepare-compiler-delivery.mjs','scripts/test-compiler-delivery.mjs']:[]),
 'compatibility/core-artifacts-'+versionKey+'.json','scripts/core-compatibility.mjs','scripts/test-current-lib-api-v021.mjs','scripts/current-compiler-integrity.mjs','scripts/test-current-compiler-integrity.mjs','scripts/test-current-compiler.mjs','scripts/test-current-private-helpers.mjs','scripts/qualify-current-compiler.mjs',
 'runtime/wasmc-runtime-v0/compiler.wasm','runtime/wasmc-runtime-v0/manifest.json','runtime/wasmc-runtime-v0/receipts/compiler-wasm.json','runtime/registry-v0/packages/wasmc-runtime/0.1.0-runtime-v0.json','runtime/registry-v0/channels/dev.json'].sort();
 put('current/compiler-release.json',{schema:'wasmc.current-compiler/v2',version:options['--version'],source_commit:options['--source-commit'],source_branch:options['--source-branch'],source_build_receipt_sha256:options['--build-receipt-sha256'],cargo_lock_sha256:options['--cargo-lock-sha256'],compiler:row('current/wasmc_compiler.wasm'),imports:0,...(legacyMaxCompilerBytes===null?{}:{max_bytes:legacyMaxCompilerBytes}),standard_app_sha256:options['--standard-app-sha256'],active_compiler_versions:1,binary_paths:binaries,embedded_paths:embeddings,artifacts:paths.map(row),immutable_selection:'Use the whole product candidate digest and fixed public commit; mutable main is discovery.',scope:'Current compiler identity and carrier integrity; whole product and publication require independent release admission'});
}
const model=json('current/compiler-release.json');
assert.equal(model.schema,'wasmc.current-compiler/v2');
assert.equal(model.version,productVersion);
if(legacyMaxCompilerBytes===null){
 assert.equal(Object.hasOwn(model,'max_bytes'),false,'successor manifest has no fixed compiler ceiling');
}else{
 assert.equal(model.max_bytes,legacyMaxCompilerBytes,'historical compiler manifest byte budget');
}
assert.match(model.source_commit,/^[a-f0-9]{40}$/);assert.match(model.source_build_receipt_sha256,/^[a-f0-9]{64}$/);assert.match(model.cargo_lock_sha256,/^[a-f0-9]{64}$/);
assert.deepEqual(model.compiler,row('current/wasmc_compiler.wasm'));assert.equal(model.active_compiler_versions,1);assert.deepEqual(model.binary_paths,binaries);assert.deepEqual(model.embedded_paths,embeddings);
assert.equal(new Set(model.artifacts.map(r=>r.path)).size,model.artifacts.length);for(const v of model.artifacts)assert.deepEqual(v,row(v.path));
const runtime=json('runtime/wasmc-runtime-v0/manifest.json'),receipt=json('runtime/wasmc-runtime-v0/receipts/compiler-wasm.json'),descriptor=json('runtime/registry-v0/packages/wasmc-runtime/0.1.0-runtime-v0.json'),channel=json('runtime/registry-v0/channels/dev.json');
assert.equal(runtime.compiler.file.sha256,pin);assert.equal(receipt.compiler.sha256,pin);assert.equal(receipt.manifest.sha256,sha(read('runtime/wasmc-runtime-v0/manifest.json')));assert.equal(descriptor.compiler.sha256,pin);assert.equal(descriptor.manifest.sha256,receipt.manifest.sha256);
assert.equal(channel.packages.find(p=>p.id==='wasmc:runtime').compiler_sha256,pin);assert.equal(channel.packages.find(p=>p.id==='wasmc:runtime').manifest_sha256,receipt.manifest.sha256);
if(!refresh&&existsSync(resolve(root,'current/qualification.json'))){const q=json('current/qualification.json');assert.equal(q.accepted,true);assert.equal(q.compiler_sha256,pin);assert.equal(q.product_manifest_sha256,sha(read('current/compiler-release.json')));assert.equal(q.source_free,true);}
if(process.argv.includes('--require-qualification'))assert.ok(existsSync(resolve(root,'current/qualification.json')));
console.log(JSON.stringify({accepted:true,version:model.version,compiler_sha256:pin,active_compiler_versions:1,binaries:binaries.length,embeddings:embeddings.length,artifacts:model.artifacts.length}));
