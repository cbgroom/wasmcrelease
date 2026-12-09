// Offline product-identity gate. This does not publish, sign or grant authority.
import assert from 'node:assert/strict';
import {compilerDeliveryReceiptPath,currentCompatibilityPath,requiresPrivateHelperQualification,requiresIfBranchScopeQualification,requiresCheckedChunkQualification,requiresCheckedChunkAdmission} from './current-release-version.mjs';
import {loadBoundProtocol} from './fresh-agent-learning-v1.mjs';
import {readFileSync,writeFileSync,readdirSync,lstatSync,mkdtempSync,rmSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {resolve,relative,dirname,posix,join,isAbsolute} from 'node:path';
import {tmpdir} from 'node:os';
import {spawnSync} from 'node:child_process';
import {checkedCurrentCatalog,verifyCurrentRelease,verifyCurrentReleaseV4,currentProductReader,currentProductPaths} from './current-lib-release-v3.mjs';
import {buildHistoricalClosure} from './lib-route-closure.mjs';
import {parseCatalog,resolveCatalog} from './lib-catalog.mjs';
import {instantiateLibSearch} from '../examples/lib-search/client.mjs';
import {all18Targets,needsFutureLibLicenseGate,validateFutureLibLicenses} from './future-lib-license-admission.mjs';
import {historicalNoticeProductInputs} from './current-license-policy-v3.mjs';
import {validateJsonDerivedSourceAdmission} from './json-derived-source-admission-v1.mjs';
import {verifyCompilerDelivery} from './compiler-delivery-integrity.mjs';
import {verifyMemoryBrowserSdk,verifyMemoryLibraryDeliveries} from './memory-browser-sdk.mjs';
import {verifyMixedFromCatalog} from './mixed-current-product-v1.mjs';
import {verifyPublicJsonOverlayPinned} from './json-overlay-public-v1.mjs';
import {verifyCurrentOverlayPinned,verifyCryptoAdditiveOverlayPinned,cryptoOverlayPaths,priorRelease as cryptoPriorRelease,added as cryptoAdded} from './crypto-additive-overlay-v1.mjs';
import {stdReplacementPaths,stdReplacementSchema,verifyStdReplacementOverlay} from './std-replacement-overlay.mjs';
import {validateStdCandidateSource,verifyStdCandidatePreflight} from './std-candidate-preflight.mjs';
const root=fileURLToPath(new URL('../',import.meta.url));
const hash=b=>createHash('sha256').update(b).digest('hex');
const safe=p=>typeof p==='string'&&p.split('/').every(x=>x&&x!=='.'&&x!=='..')&&!p.includes('\\')&&!p.startsWith('/');
export function relativeModuleImports(path,bytes){
  const targets=[];
  for(const match of bytes.toString('utf8').matchAll(/(?:from\s*|import\s*\(\s*|import\s*|require\s*\(\s*)['"](\.[^'"]+)['"]/g)){
    const target=posix.normalize(posix.join(posix.dirname(path),match[1]));
    if(!safe(target))throw Error('module import path outside product');
    targets.push(target);
  }
  return targets;
}
export function validateProductModuleImports(rows,read,entrypoints=['scripts/wasmc-lib.mjs','scripts/release-candidate.mjs']){
  const paths=new Set(rows.map(row=>row.path));
  const queue=[...entrypoints],visited=new Set();
  while(queue.length){
    const path=queue.pop();if(visited.has(path))continue;
    if(!paths.has(path))throw Error(`product module entry missing: ${path}`);
    visited.add(path);
    for(const target of relativeModuleImports(path,read(path))){
      if(!paths.has(target))throw Error(`product module import missing: ${path} -> ${target}`);
      if(target.endsWith('.mjs')||target.endsWith('.js'))queue.push(target);
    }
  }
  return true;
}
const legacyV1ProductSets=Object.freeze({
  '0.0.10':'dd01d2fef9a4010e0bf4ed50f2fbf790a2771c92e4a4252bd6889441bc2059d8',
  '0.0.11':'101a8a3783d52fc3d06e15731b20ec5fbe5a2bdbd7d9e964876f76ce44e33662',
  '0.0.12':'6c5da874b9a3cce2beef0936fa761c45d5e33869db165a30e3e2984622b7bb6b',
  '0.0.13':'e2a1bb7e3bf30092ddda1313a9c20dd37a36e820b076bd64e0ac6ecec6ec36d0'
});
// Narrow delivery obligations, not all public tools or a legal-review oracle.
// Keep this inside the existing candidate tool: no new relative import may
// introduce another omitted dependency into historical product inventories.
const futureLibInputs=Object.freeze([
  'LICENSE','catalog/current-v2-policy.json','catalog/libs-current-v2.json',
  'examples/lib-search/client.mjs','license-policy.json',
  'scripts/declared-thirdparty-notices.mjs','scripts/future-lib-license-admission.mjs',
  'scripts/lib-catalog.mjs','scripts/lib-install.mjs','scripts/lib-route-closure.mjs',
  'scripts/release-candidate.mjs','scripts/wasmc-lib.mjs'
]);
export const futureLibProductInputs=version=>needsFutureLibLicenseGate(version)?[...futureLibInputs]:[];
function validateFutureLibProductInputs(candidate,read){
  const inventory=new Map(candidate.product_files.map(row=>[row.path,row]));
  for(const path of futureLibProductInputs(candidate.version)){
    const row=inventory.get(path);
    if(!row)throw Error(`future Lib product input missing: ${path}`);
    const bytes=read(path);
    if(!(bytes instanceof Uint8Array)||bytes.length!==row.bytes||hash(bytes)!==row.sha256)throw Error(`future Lib product input drift: ${path}`);
  }
}
// Deliberately separate from the frozen legacy parsers. This is a bounded
// selected-world route grammar, not a full compiler/WIT validation oracle.
const routeFail=message=>{throw Error(`future current Lib routes: ${message}`);};
const digest=value=>typeof value==='string'&&/^[0-9a-f]{64}$/.test(value);
const text=bytes=>new TextDecoder('utf-8',{fatal:true,ignoreBOM:true}).decode(bytes);
const routeReceiptPath='admission/future-current-lib-routes.json';
const currentCatalogPath='catalog/libs-current-v2.json';
function futureRouteAuthority(read){
  const policy=JSON.parse(text(read('catalog/current-v2-policy.json'))),pin=policy.future_route_authority;
  if(policy.schema!=='wasmc.current-lib-policy/v1'||policy.catalog!==currentCatalogPath||!/^[0-9a-f]{40}$/.test(policy.package_authority_commit??'')||pin?.path!==routeReceiptPath||!digest(pin.sha256))routeFail('separately reviewed current-route authority pin required');
  const bytes=read(pin.path);
  if(hash(bytes)!==pin.sha256)routeFail('reviewed route receipt drift');
  const receipt=JSON.parse(text(bytes));
  if(receipt.schema!=='wasmc.future-current-route-authority/v1'||receipt.catalog?.path!==currentCatalogPath||!digest(receipt.catalog.sha256)||typeof receipt.catalog.release_tag!=='string'||!receipt.catalog.release_tag||receipt.catalog.release_commit!==policy.package_authority_commit||!safe(receipt.index?.path)||!digest(receipt.index?.sha256)||!Number.isSafeInteger(receipt.index?.bytes)||receipt.index.bytes<8||receipt.index.bytes>2097152)routeFail('route authority rejected');
  return {policy,pin,receipt};
}
export function futureLibRouteProductInputs(version,read){
  if(!needsFutureLibLicenseGate(version))return [];
  const {receipt}=futureRouteAuthority(read);
  return [routeReceiptPath,receipt.index.path];
}
function witTokens(bytes){
  if(bytes.length>1048576)routeFail('WIT byte bound');
  const source=text(bytes),tokens=[];let at=0;
  while(at<source.length){
    if(/\s/.test(source[at])){at++;continue;}
    if(source.startsWith('//',at)){const end=source.indexOf('\n',at+2);at=end<0?source.length:end+1;continue;}
    if(source.startsWith('/*',at)){at+=2;let depth=1;while(at<source.length&&depth){if(source.startsWith('/*',at)){depth++;at+=2;}else if(source.startsWith('*/',at)){depth--;at+=2;}else at++;}if(depth)routeFail('unclosed WIT comment');continue;}
    const match=/^(?:->|%?[A-Za-z_][A-Za-z0-9_-]*|[0-9]+|[{}()<>,:;=@.\[\]\/])/.exec(source.slice(at));
    if(!match)routeFail('unsupported WIT token');tokens.push(match[0]);if(tokens.length>131072)routeFail('WIT token bound');at+=match[0].length;
  }
  if(tokens.length>131072)routeFail('WIT token bound');return tokens;
}
const witName=value=>{if(!/^%?[A-Za-z][A-Za-z0-9-]*$/.test(value??''))routeFail('WIT name rejected');return value.replace(/^%/,'');};
function group(tokens,at,open,close){
  if(tokens[at]!==open)routeFail('WIT group required');
  const stack=[close],pairs={'{':'}','(':')','<':'>'};let end=at+1;
  for(;end<tokens.length&&stack.length;end++){
    const value=tokens[end];if(Object.hasOwn(pairs,value))stack.push(pairs[value]);else if(['}',')','>'].includes(value)){if(stack.pop()!==value)routeFail('WIT unbalanced');}
  }
  if(stack.length)routeFail('WIT unbalanced');return {body:tokens.slice(at+1,end-1),end};
}
function statements(tokens){
  const rows=[];let start=0,at=0;
  while(at<tokens.length){if(['{','(','<'].includes(tokens[at])){const close={'{':'}','(':')','<':'>'}[tokens[at]];at=group(tokens,at,tokens[at],close).end;}else if(tokens[at]===';'){rows.push(tokens.slice(start,at));start=++at;}else at++;}
  if(start!==tokens.length)routeFail('WIT statement terminator required');return rows;
}
function splitTypes(tokens){
  const rows=[];let start=0,at=0;
  while(at<tokens.length){if(['(','<'].includes(tokens[at]))at=group(tokens,at,tokens[at],tokens[at]==='('?')':'>').end;else if(tokens[at]===','){rows.push(tokens.slice(start,at));start=++at;}else at++;}
  if(start<tokens.length)rows.push(tokens.slice(start));return rows;
}
function witType(tokens,resources){
  let at=0;
  const parse=()=>{
    const name=tokens[at++];if(name==='_')return '_';const id=witName(name);
    if(tokens[at]!=='<')return name==='result'?'result<_,_>':resources.has(id)?`own<${id}>`:id;
    at++;const args=[];
    if(['own','borrow'].includes(id)){args.push(witName(tokens[at++]));}
    else {args.push(parse());while(tokens[at]===','){at++;args.push(parse());}}
    if(tokens[at++]!=='>')routeFail('WIT type unbalanced');
    const limits={list:[1,1],option:[1,1],result:[1,2],tuple:[1,64],own:[1,1],borrow:[1,1]};
    if(!Object.hasOwn(limits,id)||args.length<limits[id][0]||args.length>limits[id][1]||(['own','borrow'].includes(id)&&!resources.has(args[0])))routeFail('unsupported WIT type');
    if(id==='result'&&args.length===1)args.push('_');
    return `${id}<${args.join(',')}>`;
  };
  const result=parse();if(at!==tokens.length)routeFail('unsupported WIT type');return result;
}
function witFunction(tokens,resources,{name,resource=null,kind=null}){
  let at=0;if(kind==='constructor'){if(tokens[at++]!=='constructor')routeFail('WIT constructor required');}
  else {if(witName(tokens[at++])!==name||tokens[at++]!==':')routeFail('WIT function rejected');if(kind==='static'&&tokens[at++]!=='static')routeFail('WIT static required');if(tokens[at++]!=='func')routeFail('WIT func required');}
  const params=group(tokens,at,'(',')');at=params.end;const seen=new Set();
  const parameters=splitTypes(params.body).map(row=>{const id=witName(row[0]);if(row[1]!==':'||seen.has(id))routeFail('WIT parameter rejected');seen.add(id);return `${id}:${witType(row.slice(2),resources)}`;});
  if(kind==='method'){if(seen.has('self'))routeFail('WIT receiver collision');parameters.unshift(`self:borrow<${resource}>`);}
  let result='->_';
  if(kind==='constructor'){if(at!==tokens.length)routeFail('WIT constructor result rejected');result=`->own<${resource}>`;}
  else if(at<tokens.length){if(tokens[at++]!=='->')routeFail('WIT function result rejected');
    if(tokens[at]==='(')routeFail('unsupported named WIT results');
    result='->'+witType(tokens.slice(at),resources);at=tokens.length;
    if(at!==tokens.length)routeFail('WIT result trailing tokens');
  }
  return `${name}:func(${parameters.join(',')})${result}`;
}
function witModel(bytes){
  const tokens=witTokens(bytes),interfaces=new Map(),worlds=new Map();let at=0;
  if(tokens[at++]!=='package')routeFail('WIT package missing');const end=tokens.indexOf(';',at);if(end<0)routeFail('WIT package missing');
  const identity=tokens.slice(at,end).join('');if(!/^[A-Za-z0-9_-]+:[A-Za-z0-9_-]+@\d+\.\d+\.\d+$/.test(identity))routeFail('WIT package rejected');at=end+1;
  while(at<tokens.length){const kind=tokens[at++],name=witName(tokens[at++]);if(!['interface','world'].includes(kind))routeFail('unsupported WIT top-level declaration');const value=group(tokens,at,'{','}');at=value.end;const map=kind==='interface'?interfaces:worlds;if(map.has(name))routeFail('WIT duplicate declaration');map.set(name,value.body);}
  return {identity,interfaces,worlds,typeCache:new Map()};
}
function interfaceTypes(model,iface,models){
  if(model.typeCache.has(iface))return model.typeCache.get(iface);
  const body=model.interfaces.get(iface);if(!body)routeFail('WIT use interface missing');const types=new Map();model.typeCache.set(iface,types);let p=0;
  const add=(name,value)=>{if(types.has(name))routeFail('WIT duplicate type');types.set(name,value);};
  while(p<body.length){const start=p,kind=body[p];
    if(['resource','record','enum','variant','flags'].includes(kind)){p++;const name=witName(body[p++]);add(name,{kind:kind==='resource'?'resource':'value'});if(body[p]===';'&&kind==='resource')p++;else {p=group(body,p,'{','}').end;if(body[p]===';')p++;}}
    else {
      while(p<body.length&&body[p]!==';'){if(['{','(','<'].includes(body[p]))p=group(body,p,body[p],{'{':'}','(':')','<':'>'}[body[p]]).end;else p++;}if(body[p++]!==';')routeFail('WIT declaration terminator required');const row=body.slice(start,p-1);
      if(kind==='type'){const name=witName(row[1]);if(row[2]!=='=')routeFail('WIT alias rejected');add(name,{kind:'alias',target:row.slice(3)});}
      if(kind==='use'){
        const open=row.indexOf('{');if(open<2||row[open-1]!=='.')routeFail('WIT use rejected');const members=group(row,open,'{','}');if(members.end!==row.length)routeFail('WIT use trailing tokens');const path=row.slice(1,open-1).join('');let owner=model,sourceIface;
        if(row.slice(1,open-1).length===1)sourceIface=witName(row[1]);
        else {const match=/^([A-Za-z0-9_-]+:[A-Za-z0-9_-]+)\/([A-Za-z0-9_-]+)@(\d+\.\d+\.\d+)$/.exec(path);if(!match)routeFail('unsupported external WIT use');owner=models.get(`${match[1]}@${match[3]}`);sourceIface=match[2];if(!owner)routeFail('external WIT use must bind selected package identity');}
        for(const member of splitTypes(members.body)){const original=witName(member[0]),name=member.length===1?original:member.length===3&&member[1]==='as'?witName(member[2]):routeFail('WIT use member rejected');add(name,{kind:'use',owner,iface:sourceIface,original});}
      }
    }
  }
  return types;
}
function resourceType(model,iface,name,models,seen=new Set()){
  const key=`${model.identity}/${iface}/${name}`;if(seen.has(key))routeFail('cyclic WIT resource alias');seen.add(key);
  const value=interfaceTypes(model,iface,models).get(name);if(!value)routeFail('WIT imported type missing');
  if(value.kind==='resource')return true;
  if(value.kind==='use')return resourceType(value.owner,value.iface,value.original,models,seen);
  if(value.kind==='alias'&&value.target.length===1){const target=witName(value.target[0]);if(interfaceTypes(model,iface,models).has(target))return resourceType(model,iface,target,models,seen);}
  return false;
}
function selectedWitRoutes(model,worldName,models){
  const {identity,interfaces,worlds}=model;
  const world=worlds.get(witName(worldName));if(!world)routeFail('selected WIT world missing');
  const exports=new Set();for(const declaration of statements(world)){
    if(declaration[0]==='import'){if(declaration.length<2)routeFail('WIT import rejected');continue;}
    if(declaration[0]!=='export'||declaration.length!==2)routeFail('unsupported selected WIT export');const name=witName(declaration[1]);if(exports.has(name)||!interfaces.has(name))routeFail('selected WIT interface missing/duplicate');exports.add(name);
  }
  if(!exports.size)routeFail('selected WIT exports missing');const routes=new Map();
  for(const iface of exports){const body=interfaces.get(iface),resources=new Set([...interfaceTypes(model,iface,models).keys()].filter(name=>resourceType(model,iface,name,models))),decls=[];let p=0;
    while(p<body.length){const start=p;
      if(['resource','record','enum','variant','flags'].includes(body[p])){
        const kind=body[p++],name=witName(body[p++]);
        if(body[p]===';'&&kind==='resource'){p++;continue;}
        const value=group(body,p,'{','}');p=value.end;if(body[p]===';')p++;if(kind==='resource')decls.push({resource:name,body:value.body});
      }else {
        while(p<body.length&&body[p]!==';'){if(['{','(','<'].includes(body[p]))p=group(body,p,body[p],{'{':'}','(':')','<':'>'}[body[p]]).end;else p++;}
        if(body[p++]!==';')routeFail('WIT interface terminator required');const row=body.slice(start,p-1);
        if(!['use','type'].includes(row[0]))decls.push({tokens:row});
      }
    }
    const add=(name,signature)=>{const key=`${identity}/${iface}#${name}`;if(routes.has(key))routeFail('WIT duplicate API');routes.set(key,signature);};
    for(const declaration of decls){
      if(declaration.resource){for(const row of statements(declaration.body)){const constructor=row[0]==='constructor';const kind=constructor?'constructor':row[2]==='static'?'static':'method';const method=constructor?null:witName(row[0]),name=constructor?`[constructor]${declaration.resource}`:`[${kind}]${declaration.resource}.${method}`;add(name,witFunction(row,resources,{name:constructor?name:method,resource:declaration.resource,kind}).replace(/^[^:]+:/,`${name}:`));}}
      else {const name=witName(declaration.tokens[0]);add(name,witFunction(declaration.tokens,resources,{name}));}
    }
  }
  return {identity,routes};
}
function strictLsi(bytes){
  const b=Buffer.from(bytes);if(b.length<8||b.length>2097152||b.subarray(0,4).toString('ascii')!=='LSI1')routeFail('LSI header rejected');
  const strings=b.readUInt16LE(4),count=b.readUInt16LE(6),rows=8+(strings+1)*4,pool=rows+count*15;
  if(!strings||!count||count>16384||pool>b.length||b.length-pool>1048576)routeFail('LSI bounds rejected');
  const offsets=Array.from({length:strings+1},(_,i)=>b.readUInt32LE(8+i*4));
  if(offsets[0]!==0||offsets.at(-1)!==b.length-pool||offsets.some((v,i)=>v>b.length-pool||(i&&v<offsets[i-1])))routeFail('LSI offsets/trailing bytes rejected');
  const values=[];let previous;
  for(let i=0;i<strings;i++){const raw=b.subarray(pool+offsets[i],pool+offsets[i+1]);if(raw.length>4096||(previous&&Buffer.compare(previous,raw)>=0))routeFail('LSI strings rejected');values.push(text(raw));previous=raw;}
  const seen=new Set(),entries=[];let previousIdentity;
  for(let i=0;i<count;i++){const base=rows+i*15,flags=b[base],parent=b.readUInt16LE(base+1);if(flags>1||parent>=count)routeFail('LSI kind/parent rejected');const fields=Array.from({length:6},(_,k)=>{const id=b.readUInt16LE(base+3+k*2);if(id>=strings)routeFail('LSI string ID rejected');return values[id];});const [identity,signature,search_text,skill_path,wit_path,artifact_path]=fields;const identityBytes=Buffer.from(identity);if(!identity||seen.has(identity)||(previousIdentity&&Buffer.compare(previousIdentity,identityBytes)>=0))routeFail('LSI duplicate/unsorted/empty identity');previousIdentity=identityBytes;seen.add(identity);entries.push({flags,parent,identity,signature,search_text,skill_path,wit_path,artifact_path});}
  for(let i=0;i<entries.length;i++){const e=entries[i],p=entries[e.parent];if(e.flags===0?(e.parent!==i||e.signature!==''):(p.flags!==0||!e.signature||!e.identity.startsWith(p.identity+'/')))routeFail('LSI API parent closure rejected');}
  return entries;
}
function executeSearch(core,manifest,index,entries){
  // Run the same carried typed consumer in a disposable Node process. A Core
  // loop/trap cannot hang the synchronous gate. No package filesystem fallback.
  const probe=`import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';import {createHash} from 'node:crypto';const instantiateLibSearch=${instantiateLibSearch.toString()};const x=JSON.parse(readFileSync(0,'utf8'));const a=instantiateLibSearch(Buffer.from(x.core,'base64'),x.pins);assert.deepEqual(a.snapshot(),{format_version:1,entry_count:x.rows.length,index_sha256:x.pins.index_sha256});for(const row of x.rows)assert.deepEqual(a.lookup(row.identity),row);assert.equal(a.lookup('__wasmc_missing_route__'),null);for(const include_historical of [false,true]){let actual=[];for(let offset=0;offset<=x.rows.length;offset+=64){const result=a.search({text:'',include_historical},offset,64);assert.ok(result.ok);actual.push(...result.ok);if(result.ok.length<64)break;}assert.deepEqual(actual,x.rows);}console.log(JSON.stringify({accepted:true,entries:x.rows.length,lookups:x.rows.length,paginated_searches:2}));`;
  const rows=entries.map(({identity,signature,skill_path,wit_path,artifact_path})=>({identity,signature,skill_path,wit_path,artifact_path}));
  const result=spawnSync(process.execPath,['--wasm-max-mem-pages=1024','--max-old-space-size=128','--input-type=module','-e',probe],{input:JSON.stringify({core:Buffer.from(core).toString('base64'),pins:{artifact_sha256:manifest.artifact.sha256,index_sha256:index.sha256,wit_package:manifest.wit.package},rows}),encoding:'utf8',timeout:10000,killSignal:'SIGKILL',maxBuffer:2097152,env:{...process.env,NODE_OPTIONS:''}});
  if(result.error||result.signal||result.status!==0)routeFail(`actual Search Core rejected (${result.error?.code??result.signal??result.status}): ${(result.stderr??'').slice(0,2048)}`);
  const observation=JSON.parse(result.stdout);if(observation.accepted!==true||observation.entries!==entries.length)routeFail('Search observation rejected');
}
export function buildFutureCurrentClosure(candidate,read){
  if(!Array.isArray(candidate.product_files)||candidate.product_files.length>10000)routeFail('bounded product inventory required');
  const inventory=new Map();for(const row of candidate.product_files){if(!safe(row.path)||inventory.has(row.path)||!digest(row.sha256)||!Number.isSafeInteger(row.bytes)||row.bytes<=0)routeFail('unique product identity required');inventory.set(row.path,row);}
  const exact=path=>{const row=inventory.get(path);if(!row)routeFail(`inventoried input required: ${path}`);const b=read(path);if(!(b instanceof Uint8Array)||b.length!==row.bytes||hash(b)!==row.sha256)routeFail(`input drift: ${path}`);return b;};
  const {pin,receipt}=futureRouteAuthority(exact),catalogBytes=exact(currentCatalogPath);
  if(hash(catalogBytes)!==receipt.catalog.sha256)routeFail('selected catalog drift');
  const authority={release_tag:receipt.catalog.release_tag,release_commit:receipt.catalog.release_commit},catalog=parseCatalog(catalogBytes,authority);
  if(JSON.stringify(catalog.packages.map(row=>row.id).sort())!==JSON.stringify(all18Targets))routeFail('original18 selected identities required');
  const expected=new Map(),roots=new Set(),manifests=new Map();
  const models=new Map();for(const row of catalog.packages){const model=witModel(exact(`${row.root}/lib.wit`));if(model.identity!==row.wit_package||models.has(model.identity))routeFail('WIT package model identity drift');models.set(model.identity,model);}
  for(const row of catalog.packages){
    if(row.root!==`current-libs/${row.id}/${row.version}`||row.historical||roots.has(row.root))routeFail('current exact root required');roots.add(row.root);
    resolveCatalog(catalogBytes,{catalog_sha256:receipt.catalog.sha256,id:row.id,version:row.version,wit_sha256:row.wit_sha256,artifact_sha256:row.artifact_sha256},exact,authority);
    const files=new Map(row.files.map(f=>[f.path,f])),manifest=JSON.parse(text(exact(`${row.root}/lib.json`)));
    const bound=(file,format)=>{if(!file||!safe(file.path)||!digest(file.sha256)||(format&&file.format!==format))routeFail('manifest file pin required');const path=`${row.root}/${file.path}`,b=exact(path),f=files.get(path);if(!f||f.bytes!==b.length||f.sha256!==hash(b)||file.sha256!==hash(b)||(file.bytes!==undefined&&file.bytes!==b.length))routeFail('manifest/catalog file drift');return {path,bytes:b};};
    if(manifest.schema!=='wasmc.lib/v2'||!manifest.agent?.skill)routeFail('selected v2 Skill required');
    if((manifest.bindings?.rust_component||files.has(`${row.root}/component.wasm`)||inventory.has(`${row.root}/component.wasm`))&&!manifest.component)routeFail('declared/carried Component manifest pin required');
    const skill=bound(manifest.agent.skill),wit=bound(manifest.wit),artifact=bound(manifest.artifact,'core-wasm');if(manifest.component)bound(manifest.component,'component-wasm');
    const parsed=selectedWitRoutes(models.get(row.wit_package),manifest.wit.world,models);if(parsed.identity!==row.wit_package||!parsed.identity.endsWith('@'+row.version))routeFail('selected WIT identity drift');
    const paths={skill_path:skill.path,wit_path:wit.path,artifact_path:artifact.path};
    if(expected.has(parsed.identity))routeFail('duplicate WIT identity');expected.set(parsed.identity,{signature:'',search_text:`${parsed.identity} ${row.id} ${row.keywords.join(' ')}`,...paths});
    for(const [identity,signature]of parsed.routes){if(expected.has(identity))routeFail('duplicate API identity');expected.set(identity,{signature,search_text:identity+' '+signature,...paths});}
    manifests.set(row.id,{row,manifest,artifact});
  }
  // Additional current manifests cannot hide an unselected release package.
  for(const path of inventory.keys())if(/^current-libs\/[^/]+\/[^/]+\/lib\.json$/.test(path)&&!roots.has(path.slice(0,-9)))routeFail('unselected current package');
  const search=receipt.search,selected=manifests.get('wasmc-lib-search');
  if(search?.id!=='wasmc-lib-search'||search.version!==selected.row.version||search.root!==selected.row.root||selected.manifest.wit.package!==`wasmc:lib-search@${search.version}`)routeFail('active Search must be selected inside original18');
  const pinned=(pin,path)=>{if(pin?.path!==path||!digest(pin.sha256)||hash(exact(path))!==pin.sha256)routeFail('active Search pin drift');};
  pinned(search.manifest,`${search.root}/lib.json`);pinned(search.artifact,selected.artifact.path);
  if(selected.manifest.component)pinned(search.component,`${search.root}/${selected.manifest.component.path}`);else if(search.component)routeFail('undeclared Search Component');
  const indexBytes=exact(receipt.index.path);if(indexBytes.length!==receipt.index.bytes||hash(indexBytes)!==receipt.index.sha256)routeFail('selected LSI drift');
  const entries=strictLsi(indexBytes);if(entries.length!==expected.size)routeFail('exact package/API route count required');
  let packages=0;for(const entry of entries){const row=expected.get(entry.identity);if(!row)routeFail('extra/unselected route');for(const key of ['signature','search_text','skill_path','wit_path','artifact_path'])if(entry[key]!==row[key])routeFail(`route ${key} drift`);if(entry.flags===0){packages++;if(entry.signature!=='')routeFail('package kind drift');}else if(entry.signature==='')routeFail('API kind drift');}
  if(packages!==18)routeFail('exact18 package routes required');
  executeSearch(selected.artifact.bytes,selected.manifest,receipt.index,entries);
  return {schema:'wasmc.release-candidate-lib-route-closure/v1',authority_receipt:{path:pin.path,sha256:pin.sha256},catalog:{path:receipt.catalog.path,sha256:receipt.catalog.sha256},search_index:{path:receipt.index.path,sha256:receipt.index.sha256,active_identity:selected.manifest.wit.package},release_packages:18,package_routes:packages,api_routes:entries.length-packages,candidate_extras:0,exact:true,candidate_extra_grants_release:false};
}
export function validateCandidate(candidate,read) {
  if(!['wasmc.release-product-candidate/v1','wasmc.release-product-candidate/v2','wasmc.release-product-candidate/v3'].includes(candidate.schema)||!/^\d+\.\d+\.\d+$/.test(candidate.version))throw Error('candidate schema/version rejected');
  if(candidate.schema==='wasmc.release-product-candidate/v1'&&legacyV1ProductSets[candidate.version]!==candidate.product_set_sha256)throw Error('legacy v1 candidate identity rejected; new candidates require v2 Lib route closure');
  for(const key of ['compiler_source_authority','lib_source_authority'])if(!/^[0-9a-f]{40}$/.test(candidate[key]))throw Error('exact private source authority required');
  const rows=candidate.product_files;
  if(!Array.isArray(rows)||!rows.length||rows.length>10000)throw Error('product inventory rejected');
  let previous='';
  for(const row of rows) {
    if(!safe(row.path)||row.path<=previous||!Number.isSafeInteger(row.bytes)||row.bytes<=0||!/^[0-9a-f]{64}$/.test(row.sha256))throw Error('product row rejected');
    const bytes=read(row.path);if(bytes.length!==row.bytes||hash(bytes)!==row.sha256)throw Error('product drift rejected');previous=row.path;
  }
  if(candidate.product_set_sha256!==hash(JSON.stringify(rows)))throw Error('product set identity rejected');
  if(candidate.schema==='wasmc.release-product-candidate/v3'&&/^0\.0\.(?:3[1-9]|[4-9][0-9]|[1-9][0-9]{2,})$/.test(candidate.version))
    validateProductModuleImports(rows,read);
  if(candidate.schema==='wasmc.release-product-candidate/v2'){
    const closure=candidate.lib_route_closure;
    if(closure?.schema!=='wasmc.release-candidate-lib-route-closure/v1'||!safe(closure.authority_receipt?.path)||!/^[0-9a-f]{64}$/.test(closure.authority_receipt?.sha256??'')||!safe(closure.catalog?.path)||!/^[0-9a-f]{64}$/.test(closure.catalog?.sha256??'')||!safe(closure.search_index?.path)||!/^[0-9a-f]{64}$/.test(closure.search_index?.sha256??'')||!Number.isSafeInteger(closure.release_packages)||closure.release_packages<1||!Number.isSafeInteger(closure.package_routes)||closure.package_routes!==closure.release_packages||!Number.isSafeInteger(closure.api_routes)||closure.api_routes<1||closure.candidate_extras!==0||closure.exact!==true||closure.candidate_extra_grants_release!==false)throw Error('candidate Lib route closure rejected');
  }
  if(candidate.schema==='wasmc.release-product-candidate/v3'){
    validateCurrentStageMetadataPartition(candidate);
    assert.deepEqual(candidate.current_release_closure,currentCandidateClosure(candidate,read),'current42 candidate closure drift');
  }else if(needsFutureLibLicenseGate(candidate.version)){
    validateFutureLibProductInputs(candidate,read);
    const checked=validateFutureLibLicenses(candidate,read);
    if(JSON.stringify(candidate.lib_license_admission)!==JSON.stringify(checked))throw Error('future candidate license receipt rejected');
    assert.deepEqual(candidate.lib_route_closure,buildFutureCurrentClosure(candidate,read),'future candidate current route closure drift');
  }
  return true;
}

function closureSummary(model){
  return {
    schema:'wasmc.release-candidate-lib-route-closure/v1',
    authority_receipt:model.authority_receipt,
    catalog:{path:model.catalog.path,sha256:model.catalog.sha256},
    search_index:{path:model.search_index.path,sha256:model.search_index.sha256,active_identity:model.search_index.active_identity},
    release_packages:model.release_bindings.length,
    package_routes:model.search_index.package_routes,
    api_routes:model.search_index.api_routes,
    candidate_extras:model.candidate_extras.length,
    exact:model.claims.release_catalog_exact&&model.claims.release_package_routes_exact&&model.claims.release_api_routes_exact&&model.claims.api_parents_closed,
    candidate_extra_grants_release:false
  };
}

function candidateClosure(candidate,read){
  if(candidate.schema==='wasmc.release-product-candidate/v3')return currentCandidateClosure(candidate,read);
  if(needsFutureLibLicenseGate(candidate.version))return buildFutureCurrentClosure(candidate,read);
  return closureSummary(buildHistoricalClosure(undefined,{
    release:{version:candidate.version,tag:`v${candidate.version}`,staged_product_manifest:null},
    stagedProduct:candidate
  }));
}
export function validateTransition(previous,next,candidate) {
  if(next.schema!=='wasmc.release-stage/v1'||next.version!==candidate.version||next.product_set_sha256!==candidate.product_set_sha256||!/^[0-9a-f]{40}$/.test(next.product_candidate_commit))throw Error('stage identity rejected');
  const suffix=next.stage==='prod'?'':next.stage==='dev'?'-dev.':next.stage==='main'?'-main.':null;
  if(suffix===null||!(suffix===''?next.tag===`v${next.version}`:new RegExp(`^v${next.version.replaceAll('.','\\.')}${suffix.replace('.','\\.')}[1-9][0-9]*$`).test(next.tag)))throw Error('stage tag rejected');
  if(next.stage==='dev'){if(previous!==null)throw Error('dev must begin a new candidate');return true;}
  if(!previous||previous.version!==next.version||previous.product_set_sha256!==next.product_set_sha256||previous.product_candidate_commit!==next.product_candidate_commit||previous.stage!==(next.stage==='main'?'dev':'main'))throw Error('promotion cannot rebuild or skip stages');
  if(next.qualification?.accepted!==true||next.qualification?.lib_search_result!=='success'||next.qualification?.full_consumer_result!=='success'||next.qualification?.tested_product_set_sha256!==candidate.product_set_sha256||!/^[0-9a-f]{40}$/.test(next.qualification?.tested_source_commit))throw Error('exact successful qualification required');
  return true;
}
function walk(directory) {
  return readdirSync(resolve(root,directory)).sort().flatMap(name=>{
    if(['target','.DS_Store'].includes(name))return [];
    const path=`${directory}/${name}`,s=lstatSync(resolve(root,path));
    if(s.isSymbolicLink())throw Error('product symlink rejected');
    return s.isDirectory()?walk(path):[path];
  });
}

export const currentStageMetadataPaths=Object.freeze([
  'agent-quickstart.json','agent-release-orientation.json','lib-ecosystem-control-plane.json',
  'release-lib-route-readiness.json','release-surfaces.json'
]);
export function validateCurrentStageMetadataPartition(candidate){
  assert.deepEqual(candidate.stage_metadata_paths,currentStageMetadataPaths,'exact current lifecycle projections');
  const products=new Set(candidate.product_files.map(row=>row.path));
  for(const path of currentStageMetadataPaths)assert.ok(!products.has(path),'lifecycle projection cannot be frozen product bytes: '+path);
  return true;
}
export const currentCIProductInputs=Object.freeze([
  "host/core/io/README.md",
  "host/core/io/test.mjs",
  "host/core/io/snapshot-test.mjs",
  "host/core/io/lifetime-test.mjs",
  "host/tests/e2e/rust/tests/portable_std.rs",
  ".github/workflows/portable-std.yml",
  ".github/workflows/sdk-agent-guidance.yml",
  ".github/workflows/rust-host-sdk.yml",
  ".github/workflows/release-surfaces.yml",
  ".github/workflows/client-gateway.yml",
  ".github/workflows/native-compiler.yml",
  "scripts/native-package.mjs",
  "scripts/test-native-compiler.mjs",
  "scripts/test-native-package.mjs",
  "scripts/pi-pre-release-gate-v1.mjs",
  "scripts/run-pi-learning-model-v1.mjs",
  "scripts/aggregate-native-cli-perf.mjs",
  "scripts/test-current-lib-api-v021.mjs",
  "scripts/test-current-compiler-integrity.mjs",
  "scripts/test-current-compiler.mjs",
  "scripts/qualify-current-compiler.mjs",
  "scripts/fixtures/ios-wss-cert.pem",
  "scripts/fixtures/ios-wss-key.pem",
  "docs/DYNAMIC_LIB_GRAPH_MODEL.md",
  "host/drivers/tcp/rust/Cargo.toml",
  "host/drivers/udp/rust/Cargo.toml",
  "scripts/lib-refresh-v2.mjs",
  "scripts/lib-refresh-runner-v2.mjs",
  "scripts/lib-refresh-cache-v2.mjs",
  "scripts/lib-refresh-native-v2.mjs",
  "scripts/lib-refresh-resource-core-v2.mjs",
  "scripts/lib-refresh-upstream-source-v2.mjs",
  "Cargo.lock",
  "Cargo.toml",
  "bench/host-external-load.json",
  "bench/manifest.json",
  "docs/FRESH_AGENT_LEARNING_FLYWHEEL.md",
  "docs/RELEASE_SURFACES.md",
  "examples/agent-start/run.mjs",
  "examples/current/standard.mjs",
  "examples/lib-search/run.mjs",
  "examples/lib-search/rust/Cargo.lock",
  "examples/lib-search/rust/Cargo.toml",
  "host/ARCHITECTURE.md",
  "host/architecture.json",
  "host/manifest.json",
  "scripts/assert-runtime-output.mjs",
  "scripts/check-core-compatibility.mjs",
  "scripts/current-compiler-integrity.mjs",
  "scripts/current-release-identity.mjs",
  "scripts/lib-ecosystem-control-plane.mjs",
  "scripts/lib-route-closure.mjs",
  "scripts/scan-reachable-credentials.mjs",
  "scripts/test-agent-guidance.mjs",
  "scripts/test-agent-quickstart.mjs",
  "scripts/test-ci-reporting.mjs",
  "scripts/test-client-foundation-gateway-v1.mjs",
  "scripts/test-client-foundation-v1.mjs",
  "scripts/test-core-compatibility.mjs",
  "scripts/test-credential-scan.mjs",
  "scripts/test-current-license-policy-v3.mjs",
  "scripts/test-current-product-v3.mjs",
  "scripts/test-dynamic-lib-graph-v1.mjs",
  "scripts/test-dynamic-lib-stateful-v1.mjs",
  "scripts/test-fresh-agent-learning-v1.mjs",
  "scripts/test-lib-catalog.mjs",
  "scripts/test-lib-current-index-v2.mjs",
  "scripts/test-lib-current-release-preflight.mjs",
  "scripts/test-lib-install.mjs",
  "scripts/test-lib-q2-evidence-v2.mjs",
  "scripts/test-lib-route-closure.mjs",
  "scripts/test-library-first.mjs",
  "scripts/test-live-agent-trace-evaluation-v1.mjs",
  "scripts/test-performance-baseline.mjs",
  "scripts/test-pi-pre-release-gate-v1.mjs",
  "scripts/test-release-channel.mjs",
  "scripts/test-wss-cancellation-v1.mjs",
  "scripts/validate-agent-docs.mjs",
  "scripts/validate-current-only-libs.mjs",
  "scripts/validate-current.mjs",
  "scripts/validate-dynamic-lib-graph-model-v1.mjs",
  "scripts/validate-integrity.mjs",
  "scripts/validate-lib-identity-coverage.mjs",
  "scripts/validate-lib-install.mjs",
  "scripts/validate-lib-refresh-v2-source.mjs",
  "scripts/validate-libs.mjs",
  "scripts/validate-license-policy.mjs",
  "scripts/validate-maintainer.sh",
  "scripts/validate-release-surfaces.mjs",
  "scripts/validate-sdk-agent-routes.mjs",
  "scripts/validate-source-free-runtime.sh",
  "scripts/wasmc-fresh-agent-evaluation-v0.mjs",
  "sdk/wasmc-host/Cargo.toml",
  "sdk/wasmc-native-compiler/Cargo.toml"
]);
export function validateCurrentCIProductInputs(candidate,read){
  const rows=new Map(candidate.product_files.map(row=>[row.path,row]));
  for(const path of currentCIProductInputs){
    const row=rows.get(path);assert.ok(row,"current CI product input missing: "+path);
    const bytes=read(path);assert.equal(bytes.length,row.bytes,"current CI input length: "+path);assert.equal(hash(bytes),row.sha256,"current CI input drift: "+path);
  }
  return true;
}
export const currentV3ProductInputs=Object.freeze([
  ...currentCIProductInputs,
  'LICENSE','catalog/current-v3-license-policy.json','scripts/current-license-policy-v3.mjs','current/compiler-release.json','catalog/libs-current-v2.json','catalog/current-index-v2.json','libspec/registry.json',
  'admission/current-refresh-cohort-v2.json','admission/current-product-v3.json',
  'scripts/current-lib-release-v3.mjs','scripts/current-lib-search-v3.mjs',
  'scripts/current-core-value-codec-v3.mjs','scripts/current-wit-routes-v3.mjs',
  'scripts/lib-install.mjs','scripts/wasmc-lib.mjs',
  'scripts/current-release-identity.mjs','scripts/ci-suite.mjs',
  'scripts/test-lib-catalog.mjs','scripts/test-lib-install.mjs','scripts/validate-lib-install.mjs',
  'scripts/validate-libs.mjs','scripts/test-current-product-v3.mjs','scripts/test-current-license-policy-v3.mjs'
]);
export function currentV3ProductInputsForVersion(version){
  return [...currentV3ProductInputs,currentCompatibilityPath(version),
    ...(compilerDeliveryReceiptPath(version)?['scripts/prepare-compiler-delivery.mjs','scripts/compiler-delivery-integrity.mjs','scripts/test-compiler-delivery.mjs','docs/RELEASE_V034.md']:[]),
    ...(version==='0.0.35'?['libspec/discovery-hints.json','scripts/test-glue-lib-discovery.mjs','scripts/test-memory-browser-sdk.mjs']:[]),
    ...(retainedDiscoveryPredecessors[version]?
      [retainedDiscoveryPredecessors[version].path,'libs/mcpgit-resident-memory/deliveries.json']:[]),
    ...(version==='0.0.38'?['libs/mcpgit-resident-memory/browser-index.json',
      'scripts/test-resident-browser-sdk-index.mjs', 'scripts/wasmc-browser-sdk-search.mjs']:[]),
    ...(Number(version.split('.')[2])>=30?['scripts/ci-rust-search-recovery.mjs','admission/string-storage-v030.json','admission/string-text-v030/options-v2.json','admission/string-text-v030/previous-cohort-v1.json']:[]),
    ...(usesSuccessorCompilerCarrier(version)?['scripts/test-current-compiler-byte-boundary-v031.mjs','scripts/materialize-canonical-host-v031.mjs','scripts/test-canonical-host-capacity-v031.mjs']:[]),
    ...(Number(version.split('.')[2])>=31?['scripts/current-normal-core-sdk-quota-check.mjs','scripts/test-current-normal-core-sdk-quota-check.mjs','scripts/update-current-corelib.mjs','scripts/corelib-abi.mjs','scripts/test-current-string-support-v031.mjs','scripts/test-canonical-checked-results-v031.mjs','scripts/test-canonical-host-sdk-v031.mjs','scripts/test-canonical-host-import-demand-v031.mjs','scripts/mixed-current-product-v1.mjs','scripts/project-frozen-search-index-v1.mjs']:[]),
    ...(requiresCheckedChunkAdmission(version)?['scripts/test-checked-chunk-admission-v031.mjs']:[]),
    ...(requiresCheckedChunkQualification(version)?['admission/checked-chunk-v0'+version.split('.')[2]+'.json']:[]),
    ...(Number(version.split('.')[2])>=28?['scripts/test-unit-result-match.mjs']:[]),
    ...(Number(version.split('.')[2])>=29?['scripts/test-canonical-checked-results.mjs']:[]),
    ...(requiresIfBranchScopeQualification(version)?['scripts/ci-normal-summary.mjs','scripts/test-ci-normal-summary.mjs','.github/workflows/normal-source-free-consumer.yml','.github/workflows/current-compiler.yml','scripts/test-native-compiler.mjs','scripts/native-package.mjs']:[]),
    ...(requiresPrivateHelperQualification(version)?['scripts/current-release-version.mjs','scripts/test-current-release-version.mjs','scripts/fresh-agent-learning-v1.mjs','agent-evaluation/fresh-agent-learning-v2.json','agent-evaluation/fresh-agent-learning-v3.json']:[])];
}
export function currentProductVariant(catalogBytes,catalogSha256,read){
  const catalog=checkedCurrentCatalog(catalogBytes,catalogSha256), bytes=read(catalog.cohort.path);
  assert.equal(bytes.length,catalog.cohort.bytes,'candidate cohort bytes');
  assert.equal(hash(bytes),catalog.cohort.sha256,'candidate cohort independent identity');
  const schema=JSON.parse(bytes).schema;
  if(schema==='wasmc.mixed-current-cohort/v1')return 'mixed';
  if(schema==='wasmc.json-overlay-cohort/v1')return 'json-overlay';
  if(schema==='wasmc.json-derived-overlay-cohort/v1')return 'json-derived';
  if(schema==='wasmc.crypto-additive-overlay-cohort/v1')return 'crypto-additive';
  if(schema===stdReplacementSchema)return 'std-replacement';
  if(schema==='wasmc.public-current-refresh-cohort/v2')return 'v4';
  assert.ok(['wasmc.public-current-refresh-cohort/v1','wasmc.public-current-composition-cohort/v1'].includes(schema),'unknown candidate cohort schema');
  return 'v3';
}
export function currentProductInputsForVersion(version,variant){
  const base=currentV3ProductInputsForVersion(version);
  if(variant==='v3')return base;
  if(variant==='std-replacement'){
    assert.match(version,/^0\.0\.(?:3[6-9]|[4-9][0-9]|[1-9][0-9]{2,})$/);
    return [...currentProductInputsForVersion(version,'crypto-additive'),...Object.values(stdReplacementPaths),
      'libspec/discovery-hints.json','scripts/test-glue-lib-discovery.mjs','scripts/test-memory-browser-sdk.mjs',
      'scripts/std-replacement-overlay.mjs','scripts/std-candidate-preflight.mjs','scripts/installed-std.mjs',
      'scripts/test-ci-json-derived-routing-v1.mjs','scripts/verify-installed-std-ordinary.mjs',
      'scripts/verify-installed-std-profiles.mjs','scripts/verify-installed-std-rust-core.mjs',
      'scripts/fixtures/installed-std-rust-bulk.rs',
      'scripts/qualify-runtime-carrier.mjs'];
  }
  if(variant==='crypto-additive'){assert.ok(/^0\.0\.(?:3[3-9]|[4-9][0-9]|[1-9][0-9]{2,})$/.test(version),'additive overlay requires successor version');
    return [...currentProductInputsForVersion(version,'json-derived').filter(path=>path!=='scripts/test-ci-json-derived-routing-v1.mjs'),
      ...Object.values(cryptoOverlayPaths),'scripts/crypto-additive-overlay-v1.mjs','scripts/build-crypto-additive-catalog-v1.mjs','scripts/test-crypto-additive-overlay-v1.mjs',
      'scripts/test-canonical-host-crypto-v033.mjs','libspec/rust-policy.json',...['adapter.rs','delta.rs','lib.json','lib.wit'].map(file=>cryptoAdded.source+'/'+file),
      ...['Cargo.lock','notices-input.json','refresh-receipt.json','rust-policy.projection.json'].map(file=>'admission/crypto-002-authoring/'+file)];}
  if(variant==='json-overlay'||variant==='json-derived'){assert.ok(/^0\.0\.(?:3[1-9]|[4-9][0-9]|[1-9][0-9]{2,})$/.test(version),'JSON overlay requires successor version');return [...base.filter(path=>!['admission/current-product-v3.json','admission/current-refresh-cohort-v2.json','catalog/current-v3-license-policy.json'].includes(path)),
    'admission/json-overlay-cohort-v1.json','admission/json-overlay-prior-catalog-v1.json','admission/json-overlay-prior-index-v1.json','scripts/json-overlay-public-v1.mjs','scripts/test-json-overlay-product-ci-v1.mjs',
    ...(variant==='json-derived'?['scripts/test-ci-json-derived-routing-v1.mjs']:[]),
    'catalog/frozen-v030-notices-v1.json','scripts/frozen-v030-notices-v1.mjs'];}
  if(variant==='mixed')return [...base.filter(path=>!['admission/current-product-v3.json','admission/current-refresh-cohort-v2.json','catalog/current-v3-license-policy.json'].includes(path)),
    'admission/mixed-current-cohort-v1.json','catalog/current-mixed-license-policy-v1.json',
    'catalog/frozen-v030-notices-v1.json','scripts/frozen-v030-notices-v1.mjs','scripts/current-license-policy-mixed-v1.mjs',
    'scripts/mixed-current-product-v1.mjs','scripts/project-frozen-search-index-v1.mjs','scripts/qualify-mixed-release-inputs-v1.mjs',
    'scripts/test-current-product-mixed-v1.mjs','scripts/test-current-license-policy-mixed-v1.mjs','scripts/test-product-module-imports-v1.mjs'];
  assert.equal(variant,'v4');
  return [...base.filter(path=>path!=='admission/current-product-v3.json'),
    'admission/current-product-v4.json','catalog/current-v4-license-policy.json',
    'catalog/frozen-v030-notices-v1.json','scripts/current-license-policy-v4.mjs',
    'scripts/frozen-v030-notices-v1.mjs','scripts/lib-refresh-license-receipt-v1.mjs',
    'scripts/assemble-current-product-v4.mjs','scripts/test-current-product-v4.mjs',
    'scripts/frozen-root-identities-v1.mjs','scripts/test-frozen-root-identities-v1.mjs',
    'scripts/test-current-license-policy-v4.mjs','scripts/qualify-current-lib-refresh-v3.mjs',
    'scripts/test-lib-refresh-current-values.mjs','scripts/test-lib-refresh-current-data.mjs','scripts/test-current-values-component.mjs',
    'scripts/test-json-current-differential.mjs'];
}
// Historical release carriers retain their original size limit.
function usesSuccessorCompilerCarrier(version) {
  assert.match(version,/^\d+\.\d+\.\d+$/);
  const [major,minor,patch]=version.split('.').map(Number);
  return major>0||minor>0||patch>=31;
}
export function validateCurrentCompilerBytes(raw, compiler, version) {
  if(hash(raw)!==compiler.sha256||raw.length!==compiler.bytes)
    throw Error('compiler identity drift');
  if(!usesSuccessorCompilerCarrier(version)&&raw.length>2*1024*1024)
    throw Error('compiler exceeds historical byte budget');
  if(WebAssembly.Module.imports(new WebAssembly.Module(raw)).length)throw Error('compiler imports forbidden');
}
export function validateCheckedChunkAdmission(admission,compiler,read){
  assert.equal(admission.schema,'wasmc.canonical-checked-chunk-admission/v1');
  assert.equal(admission.accepted,true,'checked-chunk admission is not complete');
  assert.equal(admission.version,compiler.version,'checked-chunk version mismatch');
  assert.match(compiler.source_commit??'',/^[0-9a-f]{40}$/);
  assert.equal(compiler.source_branch,'master');
  assert.equal(admission.canonical_source,compiler.source_commit,'checked-chunk source mismatch');
  const pin=(row,path)=>{
    assert.equal(row?.path,path,'checked-chunk input path');
    const bytes=read(path);assert.equal(bytes.length,row.bytes,'checked-chunk input bytes: '+path);
    assert.equal(hash(bytes),row.sha256,'checked-chunk input digest: '+path);return bytes;
  };
  const compilerBytes=pin(admission.compiler,'current/wasmc_compiler.wasm');
  assert.equal(hash(compilerBytes),compiler.compiler.sha256,'checked-chunk compiler mismatch');
  assert.equal(compilerBytes.length,compiler.compiler.bytes);
  const provider=pin(admission.canonical_provider,'current/lib_core.wasm');
  const profile=JSON.parse(pin(admission.profile_map,'examples/current/canonical-host-v031/checked-chunk-profile.json'));
  const plan=pin(admission.native_plan,'examples/current/canonical-host-v031/producer-assets/caller-plan.json');
  const frame=JSON.parse(pin(admission.frame_expected,'examples/current/canonical-host-v031/expected-frame.json'));
  assert.equal(profile.schema,'wasmc.canonical-checked-chunk-assets/v1');assert.equal(profile.version,compiler.version);
  assert.equal(profile.compiler.sha256,compiler.compiler.sha256);assert.equal(profile.compiler.bytes,compiler.compiler.bytes);
  assert.equal(profile.assets?.['provider.core']?.sha256,hash(provider));
  assert.equal(frame.compiler_sha256,compiler.compiler.sha256);assert.equal(frame.caller_plan_sha256,hash(plan));
  assert.equal(admission.native_sealed_modules,8);assert.equal(frame.module_count,8);
  return true;
}
export function currentCandidateClosure(candidate,read){
  const rows=new Map(candidate.product_files.map(r=>[r.path,r]));
  const exact=path=>{
    const row=rows.get(path);if(!row)throw Error('current product input missing: '+path);
    const bytes=read(path);if(bytes.length!==row.bytes||hash(bytes)!==row.sha256)throw Error('current product input drift: '+path);
    return bytes;
  };
  const catalogBytes=exact('catalog/libs-current-v2.json');
  if(candidate.current_catalog?.path!=='catalog/libs-current-v2.json'||hash(catalogBytes)!==candidate.current_catalog.sha256)throw Error('current catalog independent candidate pin');
  const catalog=checkedCurrentCatalog(catalogBytes,candidate.current_catalog.sha256);
  const variant=currentProductVariant(catalogBytes,candidate.current_catalog.sha256,exact);
  if(variant==='json-derived'||variant==='crypto-additive')validateJsonDerivedSourceAdmission(candidate.derived_source_admission);
  if(variant==='std-replacement')validateStdCandidateSource(candidate,catalog,JSON.parse(exact(catalog.cohort.path)));
  if(retainedDiscoveryPredecessors[candidate.version]){
    assert.equal(variant,'std-replacement');
    const prior=retainedDiscoveryPredecessor(candidate,catalog,exact);
    for(const row of prior.product_files.filter(row=>retainedDiscoveryInput(row.path))){
      assert.equal(hash(exact(row.path)),row.sha256,'retained input '+row.path);
    }
  }
  for(const path of currentProductInputsForVersion(candidate.version,variant))exact(path);
  validateCurrentCIProductInputs(candidate,read);
  if(catalog.version!==candidate.version)throw Error('current catalog release version drift');
  const compiler=JSON.parse(exact('current/compiler-release.json'));
  if(compiler.schema!=='wasmc.current-compiler/v2'||compiler.version!==candidate.version||
     compiler.source_commit!==candidate.compiler_source_authority||compiler.source_branch!=='master')
    throw Error('canonical compiler source/version authority drift');
  if(requiresCheckedChunkAdmission(candidate.version))
    validateCheckedChunkAdmission(JSON.parse(exact('admission/checked-chunk-v0'+candidate.version.split('.')[2]+'.json')),compiler,exact);
  const compatibility=JSON.parse(exact(currentCompatibilityPath(candidate.version)));
  assert.equal(compatibility.schema,'wasmc.core-compatibility/v1');assert.equal(compatibility.candidate_version,candidate.version);
  const compatibleCompiler=compatibility.artifacts.find(row=>row.id==='compiler');
  assert.equal(compatibleCompiler?.sha256,compiler.compiler.sha256);assert.equal(compatibleCompiler.bytes,compiler.compiler.bytes);
  if(requiresPrivateHelperQualification(candidate.version)) {
    const selected=loadBoundProtocol(exact);assert.equal(selected.protocol.release_binding.version,candidate.version);
  }
  const raw=exact('current/wasmc_compiler.wasm');
  validateCurrentCompilerBytes(raw,compiler.compiler,candidate.version);
  const deliveryPath=compilerDeliveryReceiptPath(candidate.version);
  if(deliveryPath){
    const custodyPath='current/source-build-custody-v0'+candidate.version.split('.')[2]+'.json';
    const custodyBytes=exact(custodyPath),custody=JSON.parse(custodyBytes);
    assert.equal(hash(custodyBytes),compiler.source_build_receipt_sha256);
    const previous=JSON.parse(exact(custody.actual_build_receipt.path));
    assert.equal(hash(exact(custody.actual_build_receipt.path)),custody.actual_build_receipt.sha256);
    assert.equal(custody.postprocessing.path,deliveryPath);
    assert.equal(hash(exact(custody.postprocessing.path)),custody.postprocessing.sha256);
    verifyCompilerDelivery(exact,{bytes:previous.compiler_bytes,sha256:previous.compiler_sha256},compiler.compiler,deliveryPath);
  }
  const binaries=[],embeddings=[];
  for(const [path]of rows){
    if(path.endsWith('.wasm')){
      const bytes=exact(path);let module;try{module=new WebAssembly.Module(bytes);}catch{continue;}
      if(WebAssembly.Module.exports(module).some(e=>e.name==='wasmc_compile')){
        if(hash(bytes)!==compiler.compiler.sha256)throw Error('obsolete compiler '+path);binaries.push(path);
      }
    }else if(/\.(mjs|js)$/.test(path)){
      for(const m of exact(path).toString().matchAll(/function decodeEmbeddedCompiler\(\) \{\s*const binary = atob\("([A-Za-z0-9+/=]+)"\);/g)){
        if(hash(Buffer.from(m[1],'base64'))!==compiler.compiler.sha256)throw Error('obsolete embedding '+path);embeddings.push(path);
      }
    }
  }
  assert.deepEqual(binaries.sort(),['current/wasmc_compiler.wasm','runtime/wasmc-runtime-v0/compiler.wasm']);
  assert.deepEqual(embeddings.sort(),['current/wasmc.global.js','current/wasmc.mjs','dist/wasmc.global.js']);
  assert.equal(compiler.active_compiler_versions,1);
  for(const pin of compiler.artifacts){const bytes=exact(pin.path);if(bytes.length!==pin.bytes||hash(bytes)!==pin.sha256)throw Error('compiler manifest artifact drift '+pin.path);}
  const verifier=variant==='mixed'?verifyMixedFromCatalog:variant==='v4'?verifyCurrentReleaseV4:verifyCurrentRelease;
  const rootPaths=[...rows.keys()].filter(path=>path.startsWith('current-libs/'));
  const closure=variant==='std-replacement'?
    verifyStdReplacementOverlay(catalogBytes,candidate.current_catalog.sha256,exact,rootPaths):
    ['json-overlay','json-derived','crypto-additive'].includes(variant)?
      verifyCurrentOverlayPinned(catalogBytes,candidate.current_catalog.sha256,exact,rootPaths):
      verifier(catalogBytes,candidate.current_catalog.sha256,exact,[...rows.keys()]);
  if(retainedDiscoveryPredecessors[candidate.version]){
    const sdkVersion=retainedDiscoveryPredecessors[candidate.version].sdk;
    const path=`sdk/mcpgit-resident-memory-browser/${sdkVersion}/sdk.json`;
    const manifestSha=hash(exact(path));
    const surface=JSON.parse(read('release-surfaces.json')).browser_sdk;
    assert.equal(surface.manifest,path);
    assert.equal(surface.manifest_sha256,manifestSha);
    const deliveries=verifyMemoryLibraryDeliveries(
      path=>path==='release-surfaces.json'?read(path):exact(path),catalog,surface);
    closure.browser_sdk={path,sha256:manifestSha,deliveries:surface.library_deliveries,
      wit_package:deliveries.find(row=>row.kind==='browser-sdk').wit_package};
  }else if(candidate.version==='0.0.35'||variant==='std-replacement'){
    const path='sdk/mcpgit-resident-memory-browser/0.1.0/sdk.json';
    const manifestSha=hash(exact(path));
    const {sdk}=verifyMemoryBrowserSdk(path=>path==='release-surfaces.json'?read(path):exact(path),manifestSha);
    assert.equal(sdk.candidate_release,'0.0.35');
    closure.browser_sdk={path,sha256:manifestSha};
  }
  historicalNoticeProductInputs(JSON.parse(exact(catalog.cohort.path)),exact);
  return{...closure,compiler_manifest_sha256:hash(exact('current/compiler-release.json')),
    compiler_sha256:compiler.compiler.sha256,compiler_source_commit:compiler.source_commit,
    canonical_source_branch:compiler.source_branch,compiler_build_receipt_sha256:compiler.source_build_receipt_sha256,
    compiler_carriers:{binaries,embeddings},active_compiler_versions:1};
}
const compositionCreationKeys=['catalog_sha256','composition_cohort_sha256','source_lineage_sha256'];
const mixedCreationFlags={
  '--mixed-catalog-sha256':'catalogSha','--mixed-source-root':'sourceRoot','--mixed-authority-repo':'repo',
  '--mixed-run-root':'runRoot','--mixed-receipt-sha256':'receiptSha','--mixed-producer-sha256':'producerSha',
  '--mixed-wit-tool':'witTool','--mixed-wit-tool-sha256':'witToolSha','--mixed-refs-path':'refsPath',
  '--mixed-refs-sha256':'refsSha','--mixed-q2-path':'q2Path','--mixed-q2-sha256':'q2Sha',
  '--mixed-network-path':'networkPath','--mixed-network-sha256':'networkSha',
  '--mixed-network-root':'networkRoot','--mixed-previous-parent':'previousParent'};
const stdCreationFlags={
  '--std-baseline':'baseline','--std-project':'project','--std-run':'runRoot','--std-source-repo':'sourceRepo',
  '--std-receipt-sha256':'receiptSha256','--std-producer-sha256':'producerSha256','--std-catalog-sha256':'catalogSha256'};
const jsonCreationFlags={'--json-operator-repo':'operatorRepo','--json-operator-commit':'operatorCommit','--json-operator-sha256':'operatorSha','--json-private-root':'privateRoot','--json-catalog-sha256':'catalogSha','--json-prior-catalog-sha256':'oldSha','--json-receipt-sha256':'receiptSha','--json-wit-tool':'witPath','--json-wit-tool-sha256':'witSha','--json-authority-commit':'commit'};
const jsonDerivedCreationFlags={'--derived-json-operator-repo':'operatorRepo','--derived-json-operator-commit':'operatorCommit','--derived-json-operator-sha256':'operatorSha','--derived-json-private-root':'privateRoot','--derived-json-catalog-sha256':'catalogSha','--derived-json-prior-catalog-sha256':'oldSha','--derived-json-receipt-sha256':'receiptSha','--derived-json-wit-tool':'witPath','--derived-json-wit-tool-sha256':'witSha','--derived-json-authority-commit':'commit','--derived-json-producer':'producerPath','--derived-json-producer-sha256':'producerSha','--derived-json-source-repo':'sourceRepo','--derived-json-source-commit':'buildSource'};
export async function currentCandidateArguments(argv){
  if(argv.some(value=>Object.hasOwn(stdCreationFlags,value))){
    assert.equal(argv.length,Object.keys(stdCreationFlags).length*2,'all independent Std replacement inputs required');
    const options={kind:'std-replacement'};
    for(let i=0;i<argv.length;i+=2){
      const key=stdCreationFlags[argv[i]],value=argv[i+1];
      assert.ok(key&&!Object.hasOwn(options,key)&&value&&!value.startsWith('--'),'invalid or duplicate Std replacement input');
      options[key]=value;
    }
    return options;
  }
  if(['--retain-v036-libs','--retain-v037-libs'].includes(argv[0])){
    assert.equal(argv.length,1,'qualified predecessor identity is built into the discovery version');
    return {kind:argv[0].slice(2)};
  }
  if(argv[0]==='--retain-v034-libs'){
    assert.equal(argv.length,2,'one frozen v0.0.34 checkout required');
    return {kind:'retain-v034-libs',checkout:argv[1]};
  }
  if(argv[0]==='--retain-v033-libs'){
    assert.equal(argv.length,2,'one frozen v0.0.33 checkout required');
    return {kind:'retain-v033-libs',checkout:argv[1]};
  }
  if(argv[0]==='--retain-v032-catalog'){
    assert.equal(argv.length,2,'one frozen v0.0.32 checkout required');
    return {kind:'retain-v032-catalog',checkout:argv[1]};
  }
  if(argv[0]==='--retain-v031-libs'){
    assert.equal(argv.length,2,'one frozen v0.0.31 checkout required');
    return {kind:'retain-v031-libs',checkout:argv[1]};
  }
  if(argv.some(value=>Object.hasOwn(jsonDerivedCreationFlags,value))){
    assert.equal(argv.length,Object.keys(jsonDerivedCreationFlags).length*2,'all independent derived JSON inputs required');
    const options={kind:'json-derived'};for(let i=0;i<argv.length;i+=2){const key=jsonDerivedCreationFlags[argv[i]];
      assert.ok(key&&!Object.hasOwn(options,key)&&argv[i+1]&&!argv[i+1].startsWith('--'),'unknown, duplicate or missing derived JSON input');options[key]=argv[i+1];}
    return options;
  }
  if(argv.some(value=>Object.hasOwn(jsonCreationFlags,value))){
    assert.equal(argv.length,Object.keys(jsonCreationFlags).length*2,'all independent JSON inputs required');
    const options={kind:'json-overlay'};for(let i=0;i<argv.length;i+=2){const key=jsonCreationFlags[argv[i]];
      assert.ok(key&&!Object.hasOwn(options,key)&&argv[i+1]&&!argv[i+1].startsWith('--'),'unknown, duplicate or missing JSON input');options[key]=argv[i+1];}
    return options;
  }
  if(argv.some(value=>Object.hasOwn(mixedCreationFlags,value))){
    assert.equal(argv.length,Object.keys(mixedCreationFlags).length*2,'all independent mixed inputs required');
    const options={kind:'mixed'};for(let i=0;i<argv.length;i+=2){const key=mixedCreationFlags[argv[i]];
      assert.ok(key&&!Object.hasOwn(options,key)&&argv[i+1]&&!argv[i+1].startsWith('--'),'unknown, duplicate or missing mixed input');options[key]=argv[i+1];}
    return options;
  }
  const names={'--current-catalog-sha256':'catalog_sha256',
    '--current-composition-cohort-sha256':'composition_cohort_sha256','--current-source-lineage-sha256':'source_lineage_sha256'};
  if(!argv.some(value=>Object.hasOwn(names,value))){
    const {currentReleaseArguments}=await import('./lib-current-release-preflight.mjs');return currentReleaseArguments(argv);
  }
  assert.equal(argv.length,6,'exact composition creation pins required');const options={};
  for(let i=0;i<argv.length;i+=2){const key=names[argv[i]];
    assert.ok(key&&!Object.hasOwn(options,key),'unknown, duplicate or mixed composition creation argument');
    assert.match(argv[i+1]??'',/^[0-9a-f]{64}$/);options[key]=argv[i+1];}
  return options;
}
export function verifyCurrentCandidateComposition(repo,options){
  assert.deepEqual(Object.keys(options).sort(),[...compositionCreationKeys].sort(),'closed composition creation pins');
  for(const key of compositionCreationKeys)assert.match(options[key],/^[0-9a-f]{64}$/);
  const read=currentProductReader(repo),bytes=read('catalog/libs-current-v2.json');
  const catalog=checkedCurrentCatalog(bytes,options.catalog_sha256);
  assert.equal(catalog.cohort.path,'admission/current-composition-cohort-v1.json');
  assert.equal(catalog.cohort.sha256,options.composition_cohort_sha256,'independent composition cohort identity drift');
  const cohort=JSON.parse(read(catalog.cohort.path));
  assert.equal(cohort.schema,'wasmc.public-current-composition-cohort/v1');
  assert.equal(cohort.input_prefix,'admission/current-composition-inputs-v1');
  assert.equal(cohort.source_lineage_sha256,options.source_lineage_sha256,'independent source lineage identity drift');
  const inputPaths=cohort.input_files.map(pin=>cohort.input_prefix+'/'+pin.path);
  const admittedIds=new Set(cohort.source_lineage.admitted_original_sources.map(({source})=>source.id));
  const authoringPaths=catalog.packages.flatMap(row=>admittedIds.has(row.id)
    ?Object.values(row.source).map(pin=>pin.path)
    :currentProductPaths(repo,row.source.spec.path.slice(0,-'/lib.json'.length)));
  const commonAuthoring=['libspec/registry.json','libspec/rust-policy.json','libspec/Cargo.lock'];
  const carrierPaths=cohort.source_lineage.admitted_original_sources.flatMap(({source})=>
    [...currentProductPaths(repo,source.root.locator),...currentProductPaths(repo,source.source_packet.root)]);
  const paths=[...inputPaths,...catalog.packages.flatMap(row=>currentProductPaths(repo,row.root)),...authoringPaths,...commonAuthoring,...carrierPaths];
  const closure=verifyCurrentRelease(bytes,options.catalog_sha256,read,paths);
  assert.equal(closure.schema,'wasmc.current-composition-release-closure/v1');
  assert.equal(closure.source_lineage_sha256,options.source_lineage_sha256);
  assert.equal(closure.fresh_full_q0,false);assert.equal(closure.fresh_builds,0);
  return {closure,product_inputs:[catalog.cohort.path,...inputPaths,...authoringPaths,...commonAuthoring,...carrierPaths,
    ...historicalNoticeProductInputs(cohort,read)]};
}
export async function verifyCurrentCandidateMixed(repo,options){
  assert.equal(options?.kind,'mixed');
  const {qualifyMixedReleaseInputs}=await import('./qualify-mixed-release-inputs-v1.mjs');
  const {verifyMixedFromCatalog}=await import('./mixed-current-product-v1.mjs');
  const qualification=await qualifyMixedReleaseInputs({...options,product:repo});assert.equal(qualification.accepted,true);
  const read=currentProductReader(repo),bytes=read('catalog/libs-current-v2.json');
  const catalog=checkedCurrentCatalog(bytes,options.catalogSha),cohort=JSON.parse(read(catalog.cohort.path));
  const productInputs=new Set([catalog.cohort.path,catalog.registry.path,catalog.index.path,...cohort.common_files.map(p=>p.path)]);
  for(const [name,graph] of Object.entries(cohort.inputs))for(const file of graph.files)
    productInputs.add(`admission/mixed-product-inputs-v1/${name}/${file.path}`);
  for(const row of catalog.packages){for(const file of row.files)productInputs.add(file.path);
    for(const pin of Object.values(row.source))productInputs.add(pin.path);}
  const closure=verifyMixedFromCatalog(bytes,options.catalogSha,read,[...productInputs]);
  assert.equal(closure.catalog_sha256,qualification.catalog_sha256);
  return {qualification,closure,product_inputs:[...productInputs].sort()};
}
// This successor changes the compiler only. Reopen the full Lib evidence from
// the exact v0.0.31 tag and compare every retained input before reusing it.
function retainV031Libs(repo,checkout,version,libSource){
  assert.equal(version,'0.0.32');
  assert.ok(isAbsolute(checkout),'absolute frozen checkout required');
  const frozen='d4e5eed30ca2cf60250aaf0b61eb8bf6481c34b0';
  const head=spawnSync('git',['-C',checkout,'rev-parse','HEAD'],{encoding:'utf8'});
  assert.equal(head.status,0);assert.equal(head.stdout.trim(),frozen);
  const readOld=currentProductReader(checkout),readNew=currentProductReader(repo);
  const bytes=readOld('channels/candidates/0.0.31.json');
  assert.equal(hash(bytes),'a68e1f9ac4e9e8f832c662b9b78a9c8b94f7ce0b9859cd5caef9515217259e90');
  const previous=JSON.parse(bytes);
  assert.equal(previous.lib_source_authority,libSource);
  const before=readOld(previous.current_catalog.path);
  const original=checkedCurrentCatalog(before,previous.current_catalog.sha256);
  verifyPublicJsonOverlayPinned(before,previous.current_catalog.sha256,readOld,currentProductPaths(checkout));
  const next=readNew(previous.current_catalog.path);
  const nextSha=hash(next);
  assert.deepEqual(checkedCurrentCatalog(next,nextSha),{...original,version});
  const retained=previous.product_files.filter(row=>/^(?:current-libs|libspec|licenses|standard|sdk\/wasmc-core-runtime|admission\/json-overlay-)/.test(row.path));
  for(const row of retained){
    assert.equal(hash(readOld(row.path)),row.sha256,row.path);
    assert.equal(hash(readNew(row.path)),row.sha256,row.path);
  }
  const closure=verifyPublicJsonOverlayPinned(next,nextSha,readNew,currentProductPaths(repo));
  return {catalog_sha256:nextSha,index_entries:closure.index_entries,
    public_input_paths:retained.map(row=>row.path),derived:previous.derived_source_admission};
}

// This successor adds exactly one Root. Reopen the published v0.0.32 candidate
// from its immutable tag, re-verify its catalog, require every retained public
// Lib input to be byte-identical, and verify the additive catalog on top of it.
function retainV032Catalog(repo,checkout,version,libSource){
  assert.equal(version,'0.0.33');
  assert.ok(isAbsolute(checkout),'absolute frozen checkout required');
  const head=spawnSync('git',['-C',checkout,'rev-parse','HEAD'],{encoding:'utf8'});
  assert.equal(head.status,0);assert.equal(head.stdout.trim(),'b83f5804d90f471e3284614ec398411d60876036');
  const readOld=currentProductReader(checkout),readNew=currentProductReader(repo);
  const bytes=readOld('channels/candidates/0.0.32.json');
  assert.equal(hash(bytes),'28a6c7b7f7fb786b3297b05fc2fa9e3160895172f68440fd0a468a6f942b07d0');
  const previous=JSON.parse(bytes);
  assert.equal(previous.current_catalog.sha256,cryptoPriorRelease.catalog_sha256);
  const before=readOld(previous.current_catalog.path);
  verifyPublicJsonOverlayPinned(before,previous.current_catalog.sha256,readOld,currentProductPaths(checkout));
  for(const [path,prior] of [[cryptoOverlayPaths.priorCatalog,previous.current_catalog.path],[cryptoOverlayPaths.priorIndex,'catalog/current-index-v2.json'],[cryptoOverlayPaths.priorRegistry,'libspec/registry.json']])
    assert.deepEqual(readNew(path),readOld(prior),'prior public metadata copy: '+path);
  const appended=new Set(['libspec/registry.json','libspec/rust-policy.json']);
  const retained=previous.product_files.filter(row=>/^(?:current-libs|libspec|licenses|standard|sdk\/wasmc-core-runtime|admission\/json-overlay-)/.test(row.path)&&!appended.has(row.path));
  for(const row of retained){
    assert.equal(hash(readOld(row.path)),row.sha256,row.path);
    assert.equal(hash(readNew(row.path)),row.sha256,row.path);
  }
  // The Rust policy may only gain the added Root's exact dependency specs.
  const oldPolicy=JSON.parse(readOld('libspec/rust-policy.json')),newPolicy=JSON.parse(readNew('libspec/rust-policy.json'));
  const deps=Object.keys(oldPolicy.dependencies??{});assert.ok(deps.length>0,'prior dependency specs');
  assert.deepEqual({...newPolicy,dependencies:Object.fromEntries(deps.map(k=>[k,newPolicy.dependencies[k]]))},oldPolicy,'prior Rust policy retained');
  const next=readNew(previous.current_catalog.path),nextSha=hash(next);
  assert.equal(JSON.parse(next).package_authority_commit,libSource,'additive Root authority');
  const closure=verifyCryptoAdditiveOverlayPinned(next,nextSha,readNew,currentProductPaths(repo));
  return {catalog_sha256:nextSha,index_entries:closure.index_entries,
    public_input_paths:retained.map(row=>row.path),derived:previous.derived_source_admission};
}

function retainV033Libs(repo,checkout,version,libSource){
  const baseline = {
    '0.0.34': ['0.0.33','2678ca5acd42d46a3e0128446110f16d6d7894c0','37fceb5addc9e9d3347adfb01f84d991ee0a601cfa2fbc1c726ab57ec82ac194'],
    '0.0.35': ['0.0.34','227da4b441d29c6971ecfd04696ab9110eb05717','0b7984e42af0fb30292c5247bdba31b6425021464800aaa5d04dd21104e30eaf']
  }[version];
  assert.ok(baseline,'retained crypto-additive release baseline required');
  const [priorVersion, priorCommit, priorCandidateSha] = baseline;
  assert.ok(isAbsolute(checkout),'absolute frozen checkout required');
  const head=spawnSync('git',['-C',checkout,'rev-parse','HEAD'],{encoding:'utf8'});
  assert.equal(head.status,0);assert.equal(head.stdout.trim(),priorCommit);
  const readOld=currentProductReader(checkout),readNew=currentProductReader(repo);
  const bytes=readOld('channels/candidates/'+priorVersion+'.json');
  assert.equal(hash(bytes),priorCandidateSha);
  const previous=JSON.parse(bytes);
  assert.equal(previous.lib_source_authority,libSource);
  const before=readOld(previous.current_catalog.path);
  const original=checkedCurrentCatalog(before,previous.current_catalog.sha256);
  verifyCryptoAdditiveOverlayPinned(before,previous.current_catalog.sha256,readOld,currentProductPaths(checkout));
  const next=readNew(previous.current_catalog.path),nextSha=hash(next);
  const nextCatalog=checkedCurrentCatalog(next,nextSha);
  assert.deepEqual(nextCatalog,{...original,version,...(version==='0.0.35'?{index:nextCatalog.index}:{})});
  const retained=previous.product_files.filter(row=>/^(?:current-libs|libspec|licenses|standard|sdk\/wasmc-core-runtime|admission\/(?:crypto-|json-overlay-))/.test(row.path));
  for(const row of retained){
    assert.equal(hash(readOld(row.path)),row.sha256,row.path);
    assert.equal(hash(readNew(row.path)),row.sha256,row.path);
  }
  const closure=verifyCryptoAdditiveOverlayPinned(next,nextSha,readNew,currentProductPaths(repo));
  return {catalog_sha256:nextSha,index_entries:closure.index_entries,
    public_input_paths:retained.map(row=>row.path),derived:previous.derived_source_admission};
}

const retainedDiscoveryPredecessors = {
  '0.0.37': { version: '0.0.36', path: 'channels/candidates/0.0.36.json',
    sha256: 'f1ba1429c7adceb4d5e48ac15dd2d74f3d20f958ee7a1f84ced7600e26dc852d', sdk: '0.2.0' },
  '0.0.38': { version: '0.0.37', path: 'channels/candidates/0.0.37.json',
    sha256: '1bb5814b981bbbdf674df34c4f16659a9b1670f057f7127c3b504f2d84f1722d', sdk: '0.3.0' },
};
const retainedDiscoveryInput = path => /^(?:current-libs\/|libspec\/|licenses\/|standard\/|sdk\/wasmc-core-runtime\/|admission\/(?:std-|crypto-|json-overlay-)|catalog\/current-index-v2\.json$|current\/(?:lib_core\.wasm$|wasmc_compiler\.wasm(?:\.gz)?$|corelib\/))/.test(path);

function retainedDiscoveryPredecessor(candidate,catalog,read){
  const predecessor=retainedDiscoveryPredecessors[candidate.version];
  const bytes=read(predecessor.path);
  assert.equal(hash(bytes),predecessor.sha256,'immutable predecessor candidate pin');
  const prior=JSON.parse(bytes);
  const oldCatalog=Buffer.from(JSON.stringify({...catalog,version:predecessor.version},null,2)+'\n');
  assert.equal(hash(oldCatalog),prior.current_catalog.sha256,'unchanged predecessor catalog inputs');
  assert.equal(candidate.compiler_source_authority,prior.compiler_source_authority);
  assert.equal(candidate.lib_source_authority,prior.lib_source_authority);
  assert.deepEqual(candidate.std_source_admission,prior.std_source_admission);
  assert.deepEqual(candidate.derived_source_admission,prior.derived_source_admission);
  return prior;
}

export async function createCurrentCandidate(repo,{compilerSource,libSource,version,currentOptions}){
  const mixed=currentOptions?.kind==='mixed'?await verifyCurrentCandidateMixed(repo,currentOptions):null;
  const std=currentOptions?.kind==='std-replacement'?
    await verifyStdCandidatePreflight(repo,currentOptions,libSource,version):null;
  let jsonOverlay=null;
  let derivedSource=std?.derivedSource??null;
  const retainedDiscoveryVersion={'retain-v036-libs':'0.0.37','retain-v037-libs':'0.0.38'}[currentOptions?.kind];
  const retainDiscovery=retainedDiscoveryVersion!==undefined;
  if(retainDiscovery)assert.equal(version,retainedDiscoveryVersion);
  if(['retain-v033-libs','retain-v034-libs'].includes(currentOptions?.kind)){
    assert.equal(version,currentOptions.kind==='retain-v034-libs'?'0.0.35':'0.0.34');
    jsonOverlay=retainV033Libs(repo,currentOptions.checkout,version,libSource);
    derivedSource=jsonOverlay.derived;
  }
  if(currentOptions?.kind==='retain-v032-catalog'){
    jsonOverlay=retainV032Catalog(repo,currentOptions.checkout,version,libSource);
    derivedSource=jsonOverlay.derived;
  }
  if(currentOptions?.kind==='retain-v031-libs'){
    jsonOverlay=retainV031Libs(repo,currentOptions.checkout,version,libSource);
    derivedSource=jsonOverlay.derived;
  }
  if(currentOptions?.kind==='json-derived'){
    const {verifyJsonDerivedSource}=await import('./json-derived-source-admission-v1.mjs');
    derivedSource=verifyJsonDerivedSource({sourceRepo:currentOptions.sourceRepo,buildSource:currentOptions.buildSource,producerSha256:currentOptions.producerSha});
  }
  if(currentOptions?.kind==='json-overlay'||currentOptions?.kind==='json-derived'){
    assert.ok(isAbsolute(currentOptions.operatorRepo??''),'absolute operator repository required');
    assert.match(currentOptions.operatorCommit??'',/^[0-9a-f]{40}$/);
    assert.match(currentOptions.operatorSha??'',/^[0-9a-f]{64}$/);
    const tmp=mkdtempSync(join(tmpdir(),'wasmc-json-operator-'));
    try {
      const archive=spawnSync('git',['-C',currentOptions.operatorRepo,'archive','--format=tar',currentOptions.operatorCommit,'--','scripts'],{maxBuffer:64*1024*1024});
      if(archive.error)throw archive.error;
      assert.equal(archive.status,0,'operator commit archive failed');
      const extract=spawnSync('tar',['-xf','-','-C',tmp],{input:archive.stdout,maxBuffer:1024*1024});
      if(extract.error)throw extract.error;
      assert.equal(extract.status,0,'operator archive extraction failed');
      const entry=join(tmp,currentOptions.kind==='json-derived'?'scripts/json-derived-candidate-admission-v1.mjs':'scripts/json-overlay-candidate-admission-v1.mjs');
      assert.equal(hash(readFileSync(entry)),currentOptions.operatorSha,'operator preflight entry identity');
      const operator=await import(pathToFileURL(entry).href);
      jsonOverlay=currentOptions.kind==='json-derived'?await operator.qualifyJsonDerivedCandidate({...currentOptions,publicRoot:repo,version}):await operator.qualifyJsonOverlayCandidate({...currentOptions,publicRoot:repo,version});
    } finally {rmSync(tmp,{recursive:true,force:true});}
  }
  const composed=currentOptions&&Object.hasOwn(currentOptions,'composition_cohort_sha256')
    ?verifyCurrentCandidateComposition(repo,currentOptions):null;
  if(!composed&&!mixed&&!jsonOverlay&&!std&&!retainDiscovery){const {requireCurrentReleaseCohort}=await import('./lib-current-release-preflight.mjs');
    await requireCurrentReleaseCohort(repo,currentOptions);}
  const read=path=>readFileSync(resolve(repo,path));
  const walk=p=>readdirSync(resolve(repo,p)).sort().flatMap(n=>{
    if(['target','.DS_Store'].includes(n))return [];
    const path=p+'/'+n,s=lstatSync(resolve(repo,path));
    if(s.isSymbolicLink()||!s.isFile()&&!s.isDirectory())throw Error('linked/nonregular product input');
    return s.isDirectory()?walk(path):[path];
  });
  const catalogBytes=read('catalog/libs-current-v2.json'),catalog=checkedCurrentCatalog(catalogBytes,hash(catalogBytes));
  const variant=currentProductVariant(catalogBytes,hash(catalogBytes),read);
  const retained=retainDiscovery?JSON.parse(read(retainedDiscoveryPredecessors[version].path)):null;
  if(retained)assert.equal(variant,'std-replacement');
  if(mixed){assert.equal(variant,'mixed');assert.equal(mixed.qualification.catalog_sha256,hash(catalogBytes));}
  if(jsonOverlay){assert.equal(variant,currentOptions.kind==='retain-v031-libs'?'json-derived':['retain-v032-catalog','retain-v033-libs','retain-v034-libs'].includes(currentOptions.kind)?'crypto-additive':currentOptions.kind);assert.equal(jsonOverlay.catalog_sha256,hash(catalogBytes));}
  const directories=['current','dist','package','examples/current','examples/base64','examples/agent-quickstart','examples/lib-search','examples/agent-start','standard','sdk','runtime',...((composed||mixed||jsonOverlay||std)?catalog.packages.map(row=>row.root):['current-libs']),'licenses',
    ...(Number(version.split('.')[2])>=29?['lib-releases/wasmc-json/0.0.7/root','lib-releases/wasmc-json/0.0.7/host']:[]),
    'skills',
    'host/contract','host/sdk','host/drivers/file/rust','host/drivers/memory/rust'];
  const compiler=JSON.parse(read('current/compiler-release.json'));
  assert.equal(compiler.version,version);assert.equal(compiler.source_commit,compilerSource);
  const compilerPaths=compiler.artifacts.map(row=>{assert.ok(safe(row.path),'unsafe compiler product input');return row.path;});
  const paths=new Set([...(Number(version.split('.')[2])>=29?['lib-releases/wasmc-json/0.0.7/cold/canonical-template.json']:[]),...currentProductInputsForVersion(version,variant),...(composed?.product_inputs??[]),...(mixed?.product_inputs??[]),...(jsonOverlay?.public_input_paths??[]),...(std?.paths??[]),...(retained?.product_files.filter(row=>retainedDiscoveryInput(row.path)).map(row=>row.path)??[]),...compilerPaths,...directories.flatMap(walk),
    'AGENTS.md','README.md','HOSTING.md','LANGUAGE.md','LIB.md','license-policy.json',
    '.github/workflows/lib-search.yml','.github/workflows/agent-discovery.yml','.github/workflows/source-free-consumer.yml','.github/workflows/host-lib-e2e.yml',
    'agent-evaluation/fresh-agent-learning-v2.json','docs/AGENT_DECISION_MODEL.md',`docs/RELEASE_V${version.split('.').slice(1).join('')}.md`,'scripts/release-candidate.mjs']);
  for(const row of catalog.packages)for(const pin of Object.values(row.source))paths.add(pin.path);
  const addImports=path=>{
    const source=read(path).toString('utf8');
    const targets=Number(version.split('.')[2])>=31?relativeModuleImports(path,Buffer.from(source)):
      [...source.matchAll(/(?:from\s*|import\s*\(\s*|import\s*)['"](\.[^'"]+)['"]/g)]
        .map(match=>relative(repo,resolve(repo,dirname(path),match[1])).split('\\').join('/'));
    for(const target of targets){
      if(!safe(target))throw Error('module import path outside product');
      if(paths.has(target))continue;paths.add(target);if(target.endsWith('.mjs')||target.endsWith('.js'))addImports(target);
    }
  };
  for(const path of [...paths])if(path.endsWith('.mjs')||path.endsWith('.js'))addImports(path);
  const product_files=[...paths].sort().map(path=>{const b=read(path);return{path,bytes:b.length,sha256:hash(b)};});
  const candidate={schema:'wasmc.release-product-candidate/v3',version,
    compiler_source_authority:compilerSource,lib_source_authority:libSource,
    current_catalog:{path:'catalog/libs-current-v2.json',sha256:hash(catalogBytes)},
    stage_metadata_paths:[...currentStageMetadataPaths],
    product_files,product_set_sha256:hash(JSON.stringify(product_files))};
  if(derivedSource)candidate.derived_source_admission=derivedSource;
  if(std)candidate.std_source_admission=std.admission;
  if(retained){
    candidate.std_source_admission=retained.std_source_admission;
    candidate.derived_source_admission=retained.derived_source_admission;
  }
  candidate.current_release_closure=currentCandidateClosure(candidate,read);
  if(composed)assert.deepEqual(composed.closure,verifyCurrentRelease(catalogBytes,currentOptions.catalog_sha256,read,[...paths]),'composition creation read fence');
  else if(mixed){assert.deepEqual(candidate.current_release_closure,mixed.closure,'mixed creation read fence');}
  else if(std){
    const closure=verifyStdReplacementOverlay(catalogBytes,currentOptions.catalogSha256,read,[...paths].filter(path=>path.startsWith('current-libs/')));
    assert.deepEqual(closure,std.closure,'Std replacement creation read fence');
  }
  else if(jsonOverlay){assert.equal(candidate.current_release_closure.catalog_sha256,jsonOverlay.catalog_sha256);assert.equal(candidate.current_release_closure.index_entries,jsonOverlay.index_entries);}
  else if(!retained&&(candidate.current_release_closure.refresh_receipt_sha256!==currentOptions.receipt_sha256||
     candidate.current_release_closure.producer_sha256!==currentOptions.producer_sha256))throw Error('independent creation cohort identity drift');
  validateCandidate(candidate,read);return candidate;
}

if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)) {
  const [command,path,source,libSourceOrVersion,explicitVersion,...currentArgs]=process.argv.slice(2);
  const read=p=>readFileSync(resolve(root,p));
  if(command==='create-current'){
    const candidate=await createCurrentCandidate(root,{compilerSource:source,libSource:libSourceOrVersion,version:explicitVersion,currentOptions:await currentCandidateArguments(currentArgs)});
    writeFileSync(path,JSON.stringify(candidate,null,2)+'\n',{flag:'wx'});
    console.log(JSON.stringify({accepted:true,schema:candidate.schema,product_set_sha256:candidate.product_set_sha256}));
  }else if(command==='create') {
    const compilerSource=explicitVersion===undefined?'e69abb73f667f3810b0c40937fd1a1e2d04d4255':source;
    const libSource=explicitVersion===undefined?source:libSourceOrVersion;
    const version=explicitVersion===undefined?libSourceOrVersion:explicitVersion;
    if(!/^[0-9a-f]{40}$/.test(compilerSource))throw Error('exact compiler source required');
    if(!/^[0-9a-f]{40}$/.test(libSource))throw Error('exact Lib source required');
    if(needsFutureLibLicenseGate(version)) {
      // New creation must first prove current source/Q0 closure. Historical
      // read-only candidate verification below remains byte-identity scoped.
      if(explicitVersion===undefined)throw Error('new product requires explicit compiler and Lib source authorities');
      const {currentReleaseArguments,requireCurrentReleaseCohort}=await import('./lib-current-release-preflight.mjs');
      await requireCurrentReleaseCohort(root,currentReleaseArguments(currentArgs));
    } else if(currentArgs.length)throw Error('unexpected candidate creation arguments');
    const productDirectories=[
      'current','standard','sdk','runtime','libs',
      ...(needsFutureLibLicenseGate(version)?['current-libs']:[]),
      'skills',
      'host/contract','host/sdk','host/drivers/file/rust','host/drivers/memory/rust'
    ];
    const carriesV019Compiler=['0.0.19','0.0.20'].includes(version);
    const releaseDocument=version==='0.0.20'?'docs/RELEASE_V020.md':version==='0.0.19'?'docs/RELEASE_V019.md':'docs/RELEASE_V018.md';
    const productFiles=[
      'AGENTS.md','README.md','HOSTING.md','LANGUAGE.md',
      'agent-quickstart.json','release-lib-route-readiness.json',
      ...(version==='0.0.20'?['LICENSE','license-policy.json']:[]),
      ...(carriesV019Compiler?['agent-evaluation/fresh-agent-learning-v2.json']:[]),
      'admission/lib-search-v040-v018-admission.json',
      ...(carriesV019Compiler?['admission/compiler-v019-u64-admission.json']:[]),
      'admission/data-foundation-v11/relational-v002-admission.json',
      'admission/mcpgit-resident-memory-v1/formal-admission.json',
      'catalog/libs-v018.json','catalog/discovery-intent-v018.json',
      'examples/lib-search/index-v018-v040.lsi',
      'host/ARCHITECTURE.md','host/architecture.json','host/manifest.json',
      'bench/manifest.json','bench/host-external-load.json',
      'docs/ASMD.md','docs/AGENT_DECISION_MODEL.md','docs/FRESH_AGENT_LEARNING_FLYWHEEL.md','docs/RELEASE_SURFACES.md',releaseDocument,'release-surfaces.json',
      'examples/lib-search/client.mjs',
      'scripts/wasmc-lib.mjs',
      'scripts/lib-catalog.mjs','scripts/lib-route-closure.mjs','scripts/release-candidate.mjs',
      'scripts/future-lib-license-admission.mjs',
      ...futureLibProductInputs(version),
      ...futureLibRouteProductInputs(version,read),
      'scripts/agent-guidance-contract.mjs',
      ...(carriesV019Compiler?['scripts/update-current-compiler.mjs']:[]),
      'scripts/test-agent-guidance.mjs',
      'scripts/validate-agent-docs.mjs',
      'scripts/validate-sdk-agent-routes.mjs',
      'skills/wasmc-lib/SKILL.md'
    ];
    const paths=[...new Set([...productDirectories.flatMap(walk),...productFiles])];
    const rows=paths.sort().map(path=>{const b=read(path);return {path,bytes:b.length,sha256:hash(b)};});
    const candidate={schema:'wasmc.release-product-candidate/v2',version,compiler_source_authority:compilerSource,lib_source_authority:libSource,product_files:rows,product_set_sha256:hash(JSON.stringify(rows))};
    if(needsFutureLibLicenseGate(version))candidate.lib_license_admission=validateFutureLibLicenses(candidate,read);
    candidate.lib_route_closure=candidateClosure(candidate,read);
    if(candidate.lib_route_closure.candidate_extras!==0)throw Error('release candidate blocked: active LibSearch must be inside the product, catalog and exact route set');
    if(candidate.schema==='wasmc.release-product-candidate/v3'){
      const exactRead=currentProductReader(root);
      assert.deepEqual(currentProductPaths(root),candidate.product_files.map(r=>r.path).filter(p=>p.startsWith('current-libs/')),'v3 actual current package inventory drift');
      validateCandidate(candidate,exactRead);
    }else validateCandidate(candidate,read);writeFileSync(path,JSON.stringify(candidate,null,2)+'\n',{flag:'wx'});
  } else if(command==='verify') {
    const candidateBytes=readFileSync(path),candidate=JSON.parse(candidateBytes);
    if(candidate.schema==='wasmc.release-product-candidate/v3'){
      if(source!=='--candidate-sha256'||!digest(libSourceOrVersion)||explicitVersion!==undefined||hash(candidateBytes)!==libSourceOrVersion)throw Error('v3 reopen requires independent expected candidate SHA256');
    }
    if(candidate.schema==='wasmc.release-product-candidate/v3'){
      const exactRead=currentProductReader(root);
      assert.deepEqual(currentProductPaths(root),candidate.product_files.map(r=>r.path).filter(p=>p.startsWith('current-libs/')),'v3 actual current package inventory drift');
      validateCandidate(candidate,exactRead);
    }else validateCandidate(candidate,read);
    if(candidate.schema==='wasmc.release-product-candidate/v2')assert.deepEqual(candidate.lib_route_closure,candidateClosure(candidate,read),'candidate Lib route closure drift');
    console.log(JSON.stringify({accepted:true,products:candidate.product_files.length,product_set_sha256:candidate.product_set_sha256}));
  } else throw Error('usage: release-candidate.mjs create FILE COMPILER_SOURCE LIB_SOURCE VERSION --current-run ABSOLUTE_RUN --current-receipt-sha256 SHA256 --current-producer-sha256 SHA256 | verify FILE');
}
