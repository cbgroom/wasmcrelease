import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {currentProductReader,hash} from './current-lib-release-v3.mjs';
import {verifyMemoryBrowserSdk} from './memory-browser-sdk.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const read = currentProductReader(root);
const {browser_sdk: surface} = JSON.parse(read('release-surfaces.json'));
const catalogSha = hash(read('catalog/libs-current-v2.json'));
const manifestSha = surface.manifest_sha256;
const {sdk,root: sdkRoot} = verifyMemoryBrowserSdk(read,manifestSha);
const payload = file => read(`${sdkRoot}/${file}`);
assert.equal(payload(sdk.component).subarray(0,8).toString('hex'),'0061736d0d000100');
assert.equal(payload(sdk.wit).toString().match(/^package ([^;]+);/m)?.[1],sdk.wit_route);
for (const file of [sdk.component,sdk.browser_entry,sdk.host_git_reader]) {
  assert.doesNotMatch(payload(file).toString(),/\/(?:Users|home)\/[^\s/]+\//);
}
const checksums = [sdk.component,sdk.wit,sdk.browser_entry,sdk.host_git_reader]
  .map(file => `${hash(payload(file))}  ${file}\n`).join('');
assert.equal(payload('SHA256SUMS').toString(),checksums);

const local = JSON.parse(payload(sdk.receipt));
assert.equal(local.write.result.passed,true);
assert.equal(local.git.addedDeltas,2);
assert.equal(local.git.followerFastForward,true);
assert.equal(local.git.divergentPushRejected,true);
assert.equal(local.reopen.result.passed,true);
assert.equal(local.reopen.result.restoredFromEmpty,'2');
assert.equal(local.reopen.result.incrementallyApplied,'2');
assert.equal(local.reopen.result.corruptArchiveRejected,true);
assert.equal(local.reopen.result.divergentStoreRejected,true);
assert.equal(local.reopen.result.resumedAfterInterruption,'3');
assert.equal(local.reopen.result.head,local.write.result.latest);

const cli = (...args) => JSON.parse(execFileSync(process.execPath,[
  'scripts/wasmc-lib.mjs','search',...args,'--catalog-sha256',catalogSha,
],{cwd:root,stdio:['ignore','pipe','pipe']}));
const browser = (...args) => cli(...args,'--browser-sdk-sha256',manifestSha);
const hit = browser('git','backup','--bound-only','true').result;
assert.equal(hit.tag,'ok');
assert.equal(hit.value.length,1);
assert.equal(hit.value[0].identity,`${sdk.id}@${sdk.version}`);
assert.equal(hit.value[0].source_path,`${sdkRoot}/${sdk.wit}`);
assert.equal(hit.value[0].wit_route,sdk.wit_route);
assert.equal(hit.value[0].delivery.manifest_sha256,manifestSha);
assert.equal(hit.value[0].delivery.kind,'browser-sdk');
assert.deepEqual(browser('git','backup','--offset','1').result.value,[]);
assert.deepEqual(browser('unrelated').result.value,[]);
assert.throws(() => cli('git','backup','--browser-sdk-sha256','0'.repeat(64)),
  /browser surface manifest pin/);
const altered = path => path === `${sdkRoot}/${sdk.browser_entry}`
  ? Buffer.from(payload(sdk.browser_entry)).fill(0,0,1)
  : read(path);
assert.throws(() => verifyMemoryBrowserSdk(altered,manifestSha),/browser SDK hash/);

const existing = cli('--package','mcpgit-resident-memory').result.value;
assert.ok(existing.some(row => row.identity === 'mcpgit-resident-memory@0.2.0' &&
  row.delivery.artifact_kind === 'wasm-core-component'));
console.log(JSON.stringify({passed:true, identity:hit.value[0].identity, manifest_sha256:manifestSha}));
