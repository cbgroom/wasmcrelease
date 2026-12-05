import assert from 'node:assert/strict';
import {readFileSync,writeFileSync,mkdtempSync,rmSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
import {join,resolve} from 'node:path';
import {tmpdir} from 'node:os';
import {fileURLToPath} from 'node:url';
import {hash,resolveCurrentPackage,currentProductPaths,currentProductReader} from './current-lib-release-v3.mjs';
import {pinnedStdInstallCatalog,verifyStdReplacementOverlay} from './std-replacement-overlay.mjs';
const repositoryRoot=fileURLToPath(new URL('../',import.meta.url));
const read=currentProductReader(repositoryRoot),catalogPath='catalog/libs-current-v2.json';
const catalogBytes=read(catalogPath);
const {catalog,sha256:catalogSha256,replacingStd}=pinnedStdInstallCatalog(catalogBytes,read);
if(replacingStd)verifyStdReplacementOverlay(catalogBytes,catalogSha256,read,currentProductPaths(repositoryRoot));
const row=catalog.packages.find(r=>r.id==='wasmc-std');
const lock=resolveCurrentPackage(catalogBytes,catalogSha256,row,read);
const lockBytes=Buffer.from(JSON.stringify(lock,null,2)+'\n');
const lockPins=new Map([
  ['0.0.30','f0c10b63f9f26bae3e71f31546f0ff37b5cff54316fa0403f35335113b52670b'],
  ['0.0.31','bdcce45fef79c1cd7bd7e146b7f3d00353c4f1dee3a8fad9f9364f5471b34734'],
  ['0.0.32','c1e42dfee4d580d731f4a9d83494a5f2e8a8896265b36a45987872a74e980978'],
  ['0.0.33','fd187207ff90e273dc0a2ac4c9408c536b29c749652e19aa4ca9f3917fd886f1'],
  ['0.0.34','5e75b74f4339489b11e6ab219fe81bb7a7ed1f4d0bc99cd7d044bc867009eac2'],
  ['0.0.35','c723363c3a911d7ab3b879f95e8c7ea4dc246b4941afb0dd672ec9d94eefeb59']
]);
if(!replacingStd&&hash(lockBytes)!==lockPins.get(catalog.version))throw Error('independent approved Std lock drift');
const [mirror='github',...options]=process.argv.slice(2);
const usage='usage: validate-lib-install.mjs MIRROR [--component-jco JCO_CLI JCO_CLI_SHA256] [--rustc RUSTC [--rust-core-preparer PREPARER PREPARER_SHA256]]';
let componentArgs,rustcPath,rustPreparerArgs;
while(options.length){
 const [option,tool]=options.splice(0,2);
 assert.ok(tool&&!tool.startsWith('--'),usage);
 if(option==='--component-jco'&&!componentArgs){
  const sha=options.shift();
  assert.match(sha??'',/^[0-9a-f]{64}$/,usage);
  componentArgs=[resolve(tool),sha];
 }else if(option==='--rustc'&&!rustcPath)rustcPath=resolve(tool);
 else if(option==='--rust-core-preparer'&&!rustPreparerArgs){
  const sha=options.shift();
  assert.match(sha??'',/^[0-9a-f]{64}$/,usage);
  rustPreparerArgs=[resolve(tool),sha];
 }else assert.fail(usage);
}
const host=globalThis.Bun?'bun':globalThis.Deno?'deno':'node';
if(componentArgs)assert.ok(replacingStd&&host==='node','the Std replacement Component check uses Node');
if(rustcPath)assert.equal(host,'node','the installed Rust Core SDK check uses Node');
if(rustPreparerArgs)assert.ok(replacingStd&&rustcPath,'the Rust Core caller preparer requires the successor Std and --rustc');
if(replacingStd&&rustcPath)assert.ok(rustPreparerArgs,'the successor Rust Core SDK check requires --rust-core-preparer');
const fixture=mkdtempSync(join(tmpdir(),'wasmc-current-live-install-'));
const run=(script,args,permissions,engineFlags=[])=>{
 let result;
 if(host==='deno'){
  const output=new Deno.Command(process.execPath,{args:['run',...permissions,script,...args],cwd:repositoryRoot,env:{},clearEnv:true,stdout:'piped',stderr:'piped'}).outputSync();
  result={status:output.code,stdout:new TextDecoder().decode(output.stdout),stderr:new TextDecoder().decode(output.stderr)};
 }else result=spawnSync(process.execPath,[...engineFlags,script,...args],{cwd:repositoryRoot,env:{},encoding:'utf8',timeout:150000});
 if(result.status!==0)throw Error(JSON.stringify({host,status:result.status,diagnostic:result.stderr.split(fixture).join('<install-fixture>')}));
 return JSON.parse(result.stdout);
};
try{
 const lockPath=join(fixture,'lock.json'),destination=join(fixture,'installed');writeFileSync(lockPath,lockBytes);
 const receipt=run('scripts/wasmc-lib.mjs',['install',lockPath,destination,'--catalog-sha256',catalogSha256,'--lock-sha256',hash(lockBytes),'--mirror',mirror],['--allow-read','--allow-write','--allow-net=raw.githubusercontent.com,cdn.jsdelivr.net']);
 const installed=resolveCurrentPackage(catalogBytes,catalogSha256,lock,path=>readFileSync(join(destination,path)));
 if(JSON.stringify(installed)!==JSON.stringify(lock))throw Error('installed complete-Root lock differs');
 const args=[join(repositoryRoot,catalogPath),catalogSha256,destination];
 let execution,memoryControl,core,coreMemory,component,componentMemory;
 if(replacingStd){
  const script='scripts/verify-installed-std-ordinary.mjs';
  execution=run(script,args,['--allow-read']);
  if(host==='node'){
   const profiles='scripts/verify-installed-std-profiles.mjs';
   memoryControl=run(script,[...args,'--memory-control'],[],['--wasm-max-mem-pages=1280']);
   core=run(profiles,[...args,'core'],[]);
   coreMemory=run(profiles,[...args,'core-memory'],[],['--wasm-max-mem-pages=1280']);
   if(componentArgs){
    component=run(profiles,[...args,'component',...componentArgs],[]);
    componentMemory=run(profiles,[...args,'component-memory',...componentArgs],[],['--wasm-max-mem-pages=224']);
   }
  }
 }else execution=run('examples/base64/run.mjs',['--installed',destination],['--allow-read']);
 const rustCore=rustcPath?run('scripts/verify-installed-std-rust-core.mjs',[...args,rustcPath,...(rustPreparerArgs??[])],[]):null;
 console.log(JSON.stringify({accepted:true,host,mirror,lock_sha256:hash(lockBytes),receipt,execution,
   ...(memoryControl?{memory_control:memoryControl,core,core_memory:coreMemory}:{}),
   ...(component?{component,component_memory:componentMemory}:{}),...(rustCore?{rust_core:rustCore}:{}),
   source:'fresh exact-public-commit HTTPS downloads',
   provider_companion:'separately pinned current tooling',artifact_changes:false}));
}finally{rmSync(fixture,{recursive:true});}
