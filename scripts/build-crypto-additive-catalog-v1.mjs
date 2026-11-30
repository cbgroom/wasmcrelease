#!/usr/bin/env node
// Materialize the v0.0.33 additive catalog from the exact v0.0.32 tag bytes,
// then re-verify it from the written files. Usage:
//   node scripts/build-crypto-additive-catalog-v1.mjs VERSION AUTHORITY_COMMIT RECEIPT_SHA256
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {writeFileSync,existsSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {currentProductReader,currentProductPaths} from './current-lib-release-v3.mjs';
import {buildCryptoAdditiveOverlay,verifyCryptoAdditiveOverlay,cryptoOverlayPaths,priorRelease} from './crypto-additive-overlay-v1.mjs';

const [version,authorityCommit,receiptSha,...rest]=process.argv.slice(2);
assert.equal(rest.length,0,'VERSION AUTHORITY_COMMIT RECEIPT_SHA256');
const root=process.cwd(),hash=b=>createHash('sha256').update(b).digest('hex');
const fromTag=path=>execFileSync('git',['show','v'+priorRelease.version+':'+path],{maxBuffer:64*1024*1024});
for(const [target,source,pin] of [[cryptoOverlayPaths.priorCatalog,'catalog/libs-current-v2.json',priorRelease.catalog_sha256],
  [cryptoOverlayPaths.priorIndex,'catalog/current-index-v2.json',priorRelease.index_sha256],
  [cryptoOverlayPaths.priorRegistry,'libspec/registry.json',priorRelease.registry_sha256]]){
  const bytes=fromTag(source);assert.equal(hash(bytes),pin,'tag bytes '+source);
  if(!existsSync(target))writeFileSync(target,bytes,{flag:'wx'});
}
const read=currentProductReader(root);
const built=buildCryptoAdditiveOverlay({read,rootPaths:currentProductPaths(root),version,authorityCommit,receiptSha});
writeFileSync('catalog/libs-current-v2.json',built.catalogBytes);
writeFileSync('catalog/current-index-v2.json',built.indexBytes);
writeFileSync(cryptoOverlayPaths.cohort,built.cohortBytes);
const reread=currentProductReader(root);
const catalogBytes=reread('catalog/libs-current-v2.json');
const result=verifyCryptoAdditiveOverlay({catalogBytes,catalogSha:hash(catalogBytes),read:reread,productPaths:currentProductPaths(root)});
console.log(JSON.stringify({...result,catalog_bytes:catalogBytes.length,index_sha256:hash(built.indexBytes),cohort_sha256:hash(built.cohortBytes)}));
