#!/usr/bin/env node
// The additive catalog accepts the exact tree and rejects each kind of drift.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {currentProductReader,currentProductPaths} from './current-lib-release-v3.mjs';
import {verifyCryptoAdditiveOverlay,cryptoOverlayPaths} from './crypto-additive-overlay-v1.mjs';

const root=new URL('../',import.meta.url).pathname;
const hash=b=>createHash('sha256').update(b).digest('hex');
const base=currentProductReader(root),paths=currentProductPaths(root);
const catalogBytes=base('catalog/libs-current-v2.json');
const run=({read=base,productPaths=paths,catalog=catalogBytes}={})=>
  verifyCryptoAdditiveOverlay({catalogBytes:catalog,catalogSha:hash(catalog),read,productPaths});
const overlay=(path,mutate)=>p=>{const b=base(p);return p===path?mutate(Buffer.from(b)):b;};
const json=(path,edit)=>overlay(path,b=>{const v=JSON.parse(b);edit(v);return Buffer.from(JSON.stringify(v,null,2)+'\n');});

const ok=run();assert.equal(ok.accepted,true);assert.equal(ok.packages,44);assert.equal(ok.added_apis,37);
const cases=[['accepts exact tree',true]];
const reject=(name,options,pattern)=>{assert.throws(()=>run(options),pattern,name);cases.push([name,false]);};

const crypto='current-libs/wasmc-crypto/0.0.2/';
reject('Root byte drift',{read:overlay(crypto+'artifact.wasm',b=>{b[b.length-1]^=1;return b;})},/pinned|digest|Root/);
reject('extra Root file',{productPaths:[...paths,crypto+'extra.txt'].sort(),read:p=>p===crypto+'extra.txt'?Buffer.from('x'):base(p)},/inventory|added package row/);
reject('prior Root drift',{read:overlay('current-libs/wasmc-json/0.2.4/lib.wit',b=>Buffer.concat([b,Buffer.from('\n')]))},/strictly equal|digest|pinned|drift|WIT/);
reject('authoring WIT drift',{read:overlay('libspec/wasmc-crypto/lib.wit',b=>Buffer.concat([b,Buffer.from('\n')]))},/digest|pinned|WIT|recomputed/);
reject('authoring delta drift changes the fingerprint',{read:overlay('libspec/wasmc-crypto/delta.rs',b=>Buffer.concat([b,Buffer.from('\n')]))},/fingerprint/);
reject('prior catalog replaced',{read:overlay(cryptoOverlayPaths.priorCatalog,b=>Buffer.concat([b,Buffer.from(' ')]))},/prior catalog pin/);
reject('prior index replaced',{read:overlay(cryptoOverlayPaths.priorIndex,b=>Buffer.concat([b,Buffer.from(' ')]))},/prior index pin/);
reject('cohort marked public admission',{read:json(cryptoOverlayPaths.cohort,v=>{v.public_admission=true;})},/pinned|digest/);
// A self-consistent catalog that edits a prior row must still fail the row comparison.
{
  const edited=JSON.parse(catalogBytes);const row=edited.packages.find(p=>p.id==='wasmc-csv');row.wit_world='changed';
  const bytes=Buffer.from(JSON.stringify(edited,null,2)+'\n');
  reject('rehashed catalog with an edited prior row',{catalog:bytes,read:p=>p==='catalog/libs-current-v2.json'?bytes:base(p)},/unchanged package row drift/);
}
{
  const edited=JSON.parse(catalogBytes);edited.packages=edited.packages.filter(p=>p.id!=='wasmc-crypto');
  const bytes=Buffer.from(JSON.stringify(edited,null,2)+'\n');
  reject('catalog without the added row',{catalog:bytes,read:p=>p==='catalog/libs-current-v2.json'?bytes:base(p)},/exactly one added package/);
}
console.log(JSON.stringify({accepted:true,cases:cases.length,rejected:cases.filter(c=>!c[1]).length,catalog_sha256:ok.catalog_sha256}));
