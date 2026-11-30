#!/usr/bin/env node
// Ordinary WAsmC source calling wasmc-crypto 0.0.2 through the canonical Host
// SDK. Recompiles the source with the product's source-free compiler, checks
// every generated module against the pinned frame, optionally re-merges with
// Binaryen, then executes the merged App through its 13 HTTP imports against
// FIPS 180-4, RFC 4231, RFC 5869, RFC 6979, RFC 8291 and RFC 8292 vectors.
// Runs on Node and Deno; Bun 1.3.14 can only run the compile stage because it
// rejects multi-memory modules (use --compiler-only).
import assert from 'node:assert/strict';
import {readFileSync,mkdtempSync,writeFileSync,rmSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {spawnSync} from 'node:child_process';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {createCanonicalHostCompiler} from '../current/canonical-host.mjs';

const repo=new URL('../',import.meta.url);
const fixture='examples/current/canonical-host-crypto-v033/';
const read=p=>new Uint8Array(readFileSync(new URL(p,repo)));
const text=p=>new TextDecoder().decode(read(p));
const hash=b=>createHash('sha256').update(b).digest('hex');
const expected=JSON.parse(text(fixture+'expected.json'));
const runtime=globalThis.Deno?'deno':globalThis.Bun?'bun':'node';
const compilerOnly=process.argv.includes('--compiler-only');

// Exact inputs: product compiler, Root, Host contracts and producer assets.
const catalog=JSON.parse(text('catalog/libs-current-v2.json'));
const row=catalog.packages.find(p=>p.id==='wasmc-crypto');
assert.ok(row,'wasmc-crypto is in the current catalog');
assert.equal(row.version,expected.root.version);assert.equal(row.manifest_sha256,expected.root.manifest_sha256);
for(const f of row.files){const b=read(f.path);assert.equal(b.length,f.bytes,f.path);assert.equal(hash(b),f.sha256,f.path);}
const compilerBytes=read('current/wasmc_compiler.wasm');
assert.equal(hash(compilerBytes),JSON.parse(text('current/compiler-release.json')).compiler.sha256);
assert.equal(hash(compilerBytes),expected.compiler_sha256);
for(const [path,pin] of Object.entries(expected.inputs)){const b=read(path);assert.equal(b.length,pin.bytes,path);assert.equal(hash(b),pin.sha256,path);}
const host=fixture.replace('canonical-host-crypto-v033','canonical-host-v031')+'host/';
const tuple=n=>Object.fromEntries([['wit','lib.wit'],['executionAbi','execution-abi.json'],['providerContract','provider-contract.json'],['binding','binding.json']].map(([k,f])=>[k,read(host+n+'/'+f)]));
const source=text(fixture+'app/crypto.wasmc');
const activationBytes=read(fixture+'app/activation.json'),activation=JSON.parse(new TextDecoder().decode(activationBytes));
assert.equal(activation.source_sha256,hash(new TextEncoder().encode(source)));
assert.equal(activation.root.manifest_sha256,row.manifest_sha256);assert.equal(activation.root.artifact_sha256,row.delivery.artifact.sha256);
const input={source,activation:activationBytes,entry:tuple('entry'),operations:tuple('operations'),
  libCore:read(row.root+'/artifact.wasm'),libWit:read(row.root+'/lib.wit'),template:read(fixture+'producer-assets/canonical-template.json')};
assert.equal(hash(input.template),activation.root.template_sha256);

const compiler=await createCanonicalHostCompiler(compilerBytes);
let result,frames=0;
try{
  result=await compiler.compile(input);frames++;
  await assert.rejects(compiler.compile({...input,source:source+'\ninvalid source'}));
  const again=await compiler.compile(input);frames++;assert.equal(hash(again.frame),hash(result.frame));
}finally{compiler.dispose();}
assert.equal(hash(result.frame),expected.frame_sha256);assert.equal(result.modules.size,8);
for(const [name,pin] of Object.entries(expected.modules)){const b=result.modules.get(name);assert.ok(b,name);assert.equal(b.length,pin.bytes,name);assert.equal(hash(b),pin.sha256,name);}
assert.equal(result.descriptor.expected_final_host_imports.length,expected.host_imports.length);

// Optional re-merge with the pinned Binaryen tool; the merged App is pinned either way.
const app=read(fixture+'app.wasm');assert.equal(hash(app),expected.app.sha256);
let remerged=false;
const merge=process.env.WASMC_WASM_MERGE;
if(merge&&!compilerOnly){
  const dir=mkdtempSync(join(tmpdir(),'wasmc-crypto-merge-'));
  try{
    for(const [name,bytes] of result.modules)writeFileSync(join(dir,name),bytes);
    const p=n=>new URL(fixture+'producer-assets/'+n,repo).pathname;
    const args=[p('prepared-transfer.wasm'),'wasmc-value-staging',join(dir,'caller.wasm'),'wasmc-snapshot-caller',
      p('prepared-lib-core.wasm'),'wasmc:lib/wasmc-crypto@'+row.version,join(dir,'lib-projection.wasm'),'wasmc-native-value-projection',
      join(dir,'lib-calls.wasm'),'wasmc-native-value-calls',join(dir,'canonical-entry.wasm'),'wasmc-canonical-app-entry',
      join(dir,'app-projection.wasm'),'wasmc-app-value-projection',join(dir,'host-entry.wasm'),'wasmc-host-entry',
      join(dir,'host-projection.wasm'),'wasmc-host-value-projection',join(dir,'host-calls.wasm'),'wasmc-native-host-calls',
      new URL('current/lib_core.wasm',repo).pathname,'wasmc:lib/wasmc.lib_managed_object_heap@4.9.0',
      '--rename-export-conflicts','--all-features','--quiet','-o',join(dir,'app.wasm')];
    const r=spawnSync(merge,args,{encoding:'utf8'});assert.equal(r.status,0,r.stderr);
    assert.equal(hash(readFileSync(join(dir,'app.wasm'))),expected.app.sha256,'re-merged App identity');remerged=true;
  }finally{rmSync(dir,{recursive:true,force:true});}
}
if(compilerOnly){
  console.log(JSON.stringify({accepted:true,qualification:'compiler-only',runtime,compiled_frames:frames,frame_sha256:hash(result.frame),guest_execution:false}));
  process.exit(0);
}

// Execute the merged App only through its canonical HTTP entry.
const kat=JSON.parse(text(fixture+'kat.json'));
const module=new WebAssembly.Module(app),imports=WebAssembly.Module.imports(module);
assert.deepEqual(imports.map(i=>i.module+'.'+i.name).sort(),expected.host_imports);
const enc=new TextEncoder(),dec=new TextDecoder();
let instance,path='/',body=new Uint8Array(),response,calls=0;
const http={};
for(const name of ['method','path','parameters','query','headers','body']){
  const data=address=>name==='body'?body:name==='path'?enc.encode(path):name==='method'?enc.encode('POST'):(()=>{const b=new Uint8Array(8);new DataView(b.buffer).setUint32(0,address+8,true);return b;})();
  http['request-'+name+'-len']=()=>{calls++;return data(0).length;};
  http['request-'+name+'-read']=(offset,address,capacity)=>{calls++;const b=data(address);assert.equal(offset,0);assert.equal(capacity,b.length);new Uint8Array(instance.exports.memory.buffer,address,b.length).set(b);return b.length;};
}
http['response-canonical-write']=(status,address,size)=>{calls++;response={status,body:new Uint8Array(instance.exports.memory.buffer.slice(address,address+size))};return 0;};
instance=new WebAssembly.Instance(module,{'mcpgit:http/v1':http});
const hex=s=>Uint8Array.from(s.match(/../g)?.map(h=>parseInt(h,16))??[]),toHex=b=>[...b].map(x=>x.toString(16).padStart(2,'0')).join('');
const u32=n=>{const b=new Uint8Array(4);new DataView(b.buffer).setUint32(0,n,false);return b;};
const frame=(...fields)=>{const parts=[];for(const f of fields){const b=f instanceof Uint8Array?f:typeof f==='number'?u32(f):enc.encode(f);parts.push(u32(b.length),b);}const out=new Uint8Array(parts.reduce((n,p)=>n+p.length,0));let at=0;for(const p of parts){out.set(p,at);at+=p.length;}return out;};
const unframe=b=>{const out=[];let at=0;while(at<b.length){const n=new DataView(b.buffer,b.byteOffset+at,4).getUint32(0,false);out.push(b.slice(at+4,at+4+n));at+=4+n;}return out;};
let requests=0;
const call=(p,...fields)=>{path=p;body=frame(...fields);response=undefined;const before=calls;
  assert.equal(instance.exports.handle(),0,p);assert.equal(calls-before,13,p);assert.ok(response,p);
  for(const n of ['__wasmc_app_input_pending','__wasmc_value_pending_allocations'])assert.equal(instance.exports[n](),0,n);
  requests++;return response;};
const ok=(p,want,...fields)=>{const r=call(p,...fields);assert.equal(r.status,200,p);assert.equal(toHex(r.body),want,p);};
const status=(p,code,...fields)=>{const r=call(p,...fields);assert.equal(r.status,code,p);return r;};
const flag=(p,...fields)=>dec.decode(call(p,...fields).body);
const rounds=Number(process.env.WASMC_CRYPTO_ROUNDS??4);
for(let round=0;round<rounds;round++){
  for(const h of ['sha256','sha384','sha512'])ok('/'+h,kat.fips180[h],hex(kat.fips180.message_hex));
  for(const v of kat.rfc4231_hmac_sha256){if(v.truncated_bits)continue;ok('/hmac',v.tag,hex(v.key),hex(v.data));
    assert.equal(flag('/hmac_verify',hex(v.key),hex(v.data),hex(v.tag)),'1');const bad=hex(v.tag);bad[0]^=1;assert.equal(flag('/hmac_verify',hex(v.key),hex(v.data),bad),'0');}
  status('/hmac_verify',422,hex('00'),hex('00'),hex('00'));
  for(const v of kat.rfc5869_hkdf_sha256){ok('/hkdf',v.okm,hex(v.salt),hex(v.ikm),hex(v.info),v.length);ok('/hkdf_extract',v.prk,hex(v.salt),hex(v.ikm));ok('/hkdf_expand',v.okm,hex(v.prk),hex(v.info),v.length);}
  status('/hkdf',422,hex('00'),hex('00'),hex('00'),0);
  const w=kat.rfc8291;
  ok('/p256_public',w.as_public,hex(w.as_private));ok('/ecdh',w.ecdh_secret,hex(w.as_private),hex(w.ua_public));
  ok('/hkdf_extract',w.prk_key,hex(w.auth_secret),hex(w.ecdh_secret));ok('/hkdf_expand',w.ikm,hex(w.prk_key),hex(w.key_info),32);
  ok('/hkdf_extract',w.prk,hex(w.salt),hex(w.ikm));ok('/hkdf_expand',w.cek,hex(w.prk),hex(w.cek_info),16);ok('/hkdf_expand',w.nonce,hex(w.prk),hex(w.nonce_info),12);
  ok('/gcm_encrypt',w.ciphertext,hex(w.cek),hex(w.nonce),new Uint8Array(),hex(w.padded_plaintext));
  ok('/gcm_decrypt',w.padded_plaintext,hex(w.cek),hex(w.nonce),new Uint8Array(),hex(w.ciphertext));
  const tampered=hex(w.ciphertext);tampered[3]^=0x80;status('/gcm_decrypt',401,hex(w.cek),hex(w.nonce),new Uint8Array(),tampered);
  status('/gcm_decrypt',422,hex(w.cek),hex('00'),new Uint8Array(),hex(w.ciphertext));
  status('/ecdh',422,hex(w.as_private),hex('04'+'00'.repeat(64)));status('/p256_public',422,hex('00'.repeat(32)));
  ok('/webpush',w.body,hex(w.ua_public),hex(w.auth_secret),hex(w.as_private),hex(w.salt),hex(w.plaintext));
  const r6=kat.rfc6979_p256_sha256,pub='04'+r6.ux+r6.uy;
  for(const s of r6.signatures){const raw=s.r+s.s;ok('/sign',raw,hex(r6.private_key),s.message);
    assert.equal(flag('/verify',hex(pub),s.message,hex(raw)),'1');assert.equal(flag('/verify',hex(pub),s.message+'x',hex(raw)),'0');
    const der=call('/to_der',hex(raw));assert.equal(der.status,200);ok('/from_der',raw,der.body);}
  status('/verify',422,hex(pub),'m',hex('00'));status('/from_der',422,hex('3000'));
  const [signingInput,sig64]=[kat.rfc8292.jwt.split('.').slice(0,2).join('.'),kat.rfc8292.jwt.split('.')[2]];
  const sig=Uint8Array.from(atob(sig64.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
  assert.equal(flag('/verify',hex(kat.rfc8292.public_key),signingInput,sig),'1');
  const vapid=call('/vapid',hex(r6.private_key),'eyJ0eXAiOiJKV1QiLCJhbGciOiJFUzI1NiJ9.eyJhdWQiOiJodHRwczovL3B1c2guZXhhbXBsZS5uZXQiLCJleHAiOjE3OTk5OTk5OTksInN1YiI6Im1haWx0bzpvcHNAZXhhbXBsZS5pbnZhbGlkIn0');
  assert.equal(vapid.status,200);const [vpub,vsig,vder]=unframe(vapid.body);assert.equal(toHex(vpub),pub);assert.equal(vsig.length,64);assert.equal(vder[0],0x30);
  const b=unframe(call('/bytes',hex('0102'),hex('030405'),1,4).body);assert.equal(toHex(b[0]),'0102030405');assert.equal(toHex(b[1]),'020304');assert.equal(toHex(b[2]),'30');
  const e=unframe(call('/bytes',hex('aa'),hex('aa'),3,1).body);assert.equal(toHex(e[1]),'');assert.equal(toHex(e[2]),'31');
  status('/missing',404);
}
console.log(JSON.stringify({accepted:true,runtime,compiler_sha256:expected.compiler_sha256,frame_sha256:expected.frame_sha256,
  compiled_frames:frames,rejection_then_recovery:true,app_sha256:expected.app.sha256,re_merged:remerged,http_imports:imports.length,
  rounds,requests,same_instance:true,pending_zero:true,rfc8291_body_byte_exact:true,rfc8292_example_verified:true,live_platform_effects:false}));
