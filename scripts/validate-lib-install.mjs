import {readFileSync,writeFileSync,mkdtempSync,rmSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {fileURLToPath} from 'node:url';
import {hash,pinnedCurrentCatalog,resolveCurrentPackage,currentProductReader} from './current-lib-release-v3.mjs';
const repositoryRoot=fileURLToPath(new URL('../',import.meta.url));
const catalogBytes=readFileSync(join(repositoryRoot,'catalog/libs-current-v2.json'));
const {catalog,sha256:catalogSha256}=pinnedCurrentCatalog(catalogBytes);
const row=catalog.packages.find(r=>r.id==='wasmc-std');
const lock=resolveCurrentPackage(catalogBytes,catalogSha256,{id:row.id,version:row.version,manifest_sha256:row.manifest_sha256,root_inventory_sha256:row.root_inventory_sha256},currentProductReader(repositoryRoot));
const lockBytes=Buffer.from(JSON.stringify(lock,null,2)+'\n');
const lockPins=new Map([
  ['0.0.30','f0c10b63f9f26bae3e71f31546f0ff37b5cff54316fa0403f35335113b52670b'],
  ['0.0.31','bdcce45fef79c1cd7bd7e146b7f3d00353c4f1dee3a8fad9f9364f5471b34734'],
  ['0.0.32','c1e42dfee4d580d731f4a9d83494a5f2e8a8896265b36a45987872a74e980978'],
  ['0.0.33','fd187207ff90e273dc0a2ac4c9408c536b29c749652e19aa4ca9f3917fd886f1'],
  ['0.0.34','5e75b74f4339489b11e6ab219fe81bb7a7ed1f4d0bc99cd7d044bc867009eac2'],
  ['0.0.35','c723363c3a911d7ab3b879f95e8c7ea4dc246b4941afb0dd672ec9d94eefeb59']
]);
if(hash(lockBytes)!==lockPins.get(catalog.version))throw Error('independent approved Std lock drift');
const mirror=process.argv[2]??'github',fixture=mkdtempSync(join(tmpdir(),'wasmc-current-live-install-'));
const host=globalThis.Bun?'bun':globalThis.Deno?'deno':'node';
const run=(script,args,permissions)=>{
 let result;
 if(host==='deno'){
  const output=new Deno.Command(process.execPath,{args:['run',...permissions,script,...args],cwd:repositoryRoot,env:{},clearEnv:true,stdout:'piped',stderr:'piped'}).outputSync();
  result={status:output.code,stdout:new TextDecoder().decode(output.stdout),stderr:new TextDecoder().decode(output.stderr)};
 }else result=spawnSync(process.execPath,[script,...args],{cwd:repositoryRoot,env:{},encoding:'utf8',timeout:150000});
 if(result.status!==0)throw Error(JSON.stringify({host,status:result.status,diagnostic:result.stderr.split(fixture).join('<install-fixture>')}));
 return JSON.parse(result.stdout);
};
try{
 const lockPath=join(fixture,'lock.json'),destination=join(fixture,'installed');writeFileSync(lockPath,lockBytes);
 const receipt=run('scripts/wasmc-lib.mjs',['install',lockPath,destination,'--catalog-sha256',catalogSha256,'--lock-sha256',hash(lockBytes),'--mirror',mirror],['--allow-read','--allow-write','--allow-net=raw.githubusercontent.com,cdn.jsdelivr.net']);
 const installed=resolveCurrentPackage(catalogBytes,catalogSha256,lock,path=>readFileSync(join(destination,path)));
 if(JSON.stringify(installed)!==JSON.stringify(lock))throw Error('installed complete-Root lock differs');
 const execution=run('examples/base64/run.mjs',['--installed',destination],['--allow-read']);
 console.log(JSON.stringify({accepted:true,host,mirror,lock_sha256:hash(lockBytes),receipt,execution,source:'fresh exact-public-commit HTTPS downloads',provider_companion:'separately pinned current tooling',artifact_changes:false}));
}finally{rmSync(fixture,{recursive:true});}
