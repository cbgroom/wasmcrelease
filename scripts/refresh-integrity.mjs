#!/usr/bin/env node
import {usesCurrentProductV3} from './current-release-version.mjs';
import { createHash } from 'node:crypto';
import { readdir, readFile, stat, writeFile } from 'node:fs/promises';
import { arch, platform, release as osRelease } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const slash = (value) => value.split('\\').join('/');
const sha = (bytes) => createHash('sha256').update(bytes).digest('hex');
const fileSha = async (path) => sha(await readFile(join(root, path)));
const executableArtifacts = new Set(['dist/wasmc.mjs', 'package/cli.mjs', 'current/wasmc.mjs', 'current/cli.mjs', 'scripts/validate-maintainer.sh', 'scripts/validate-source-free-runtime.sh']);
const expectedMode = (path) => executableArtifacts.has(path) ? '0755' : '0644';

async function walk(dir = '') {
  const base = join(root, dir);
  const rows = [];
  for (const entry of await readdir(base, { withFileTypes: true })) {
    if (entry.name === '.git' || entry.name === '.DS_Store' || entry.name === 'target' || entry.name.endsWith('.tmp')) continue;
    const rel = slash(join(dir, entry.name));
    if (entry.isDirectory()) rows.push(...await walk(rel));
    else if (entry.isFile()) rows.push(rel);
  }
  return rows;
}

const releasePath = join(root, 'release.json');
const manifestPath = join(root, 'manifest.json');
const provenancePath = join(root, 'provenance.json');
const indexPath = join(root, 'package-index.json');
const releaseJson = JSON.parse(await readFile(releasePath, 'utf8'));
const manifest = JSON.parse(await readFile(manifestPath, 'utf8'));
const index = JSON.parse(await readFile(indexPath, 'utf8'));
const preserveReleasedInventory = process.argv.includes('--preserve-released-inventory');
const versionRow = index.versions.find((row) => row.version === releaseJson.version);
if (index.latest !== releaseJson.version || !versionRow || versionRow.tag !== releaseJson.tag) {
  throw new Error('package-index latest/version row must equal release version before integrity refresh');
}

// Whole current product freeze derives its inventory from the v3 candidate.
// Never refresh the historical whole-product inventory around an overlay.
if (usesCurrentProductV3(releaseJson.version)) {
  const {validateCandidate}=await import('./release-candidate.mjs');
  const candidate=JSON.parse(await readFile(join(root,releaseJson.staged_product_manifest),'utf8'));
  if(candidate.schema!=='wasmc.release-product-candidate/v3'||candidate.version!==releaseJson.version)throw Error('exact current v3 candidate required');
  const data=new Map();for(const r of candidate.product_files)data.set(r.path,await readFile(join(root,r.path)));
  for(const path of candidate.stage_metadata_paths)data.set(path,await readFile(join(root,path)));
  validateCandidate(candidate,p=>data.get(p));
  const stagePaths=(await walk('channels')).filter(p=>p.startsWith('channels/'+releaseJson.version+'/')||['channels/dev.json','channels/main.json','channels/prod.json',releaseJson.staged_product_manifest].includes(p));
  const paths=[...new Set([...candidate.product_files.map(r=>r.path),...candidate.stage_metadata_paths,...stagePaths,
    'agent-release-orientation.json','release-lib-route-readiness.json','lib-ecosystem-control-plane.json'])].sort();
  manifest.release_id='wasmc-v'+releaseJson.version;manifest.version=releaseJson.version;manifest.release_date=versionRow.release_date;
  manifest.channel='release';manifest.released=true;manifest.stable=false;manifest.tag=releaseJson.tag;
  manifest.source_available=false;manifest.compiler_abi='wasmc-core-compiler-abi-v0';
  manifest.artifacts=await Promise.all(paths.map(async path=>{const bytes=await readFile(join(root,path));const info=await stat(join(root,path));const mode=(info.mode&0o111)?'0755':'0644';
    if(mode!==expectedMode(path))throw Error('current artifact mode violates release policy: '+path);
    return{path,bytes:bytes.length,mode,sha256:sha(bytes)};}));
  releaseJson.artifact_inventory={path:'manifest.json',integrity:'SHA256SUMS',artifacts:paths.length};
  await writeFile(releasePath,JSON.stringify(releaseJson,null,2)+'\n');await writeFile(manifestPath,JSON.stringify(manifest,null,2)+'\n');
  const provenance={schema_version:1,predicate_type:'wasmc.public-release.provenance/v3',
    source:{integrated_private_commit:releaseJson.source_commit,integrated_private_tree:releaseJson.source_tree,
      lib_source_authority:releaseJson.lib_source_authority,product_candidate_commit:releaseJson.product_candidate_commit,evidence_commit:releaseJson.evidence_commit,dirty:false},
    staged_product_manifest:releaseJson.staged_product_manifest,product_set_sha256:candidate.product_set_sha256,
    compiler_sha256:candidate.current_release_closure.compiler_sha256,current_catalog_sha256:candidate.current_catalog.sha256,
    subjects:manifest.artifacts.map(r=>({name:r.path,bytes:r.bytes,digest:{sha256:r.sha256}})),
    non_claims:['publisher signature or publisher authenticity','native-source execution or device qualification','automatic Host authority grant']};
  await writeFile(provenancePath,JSON.stringify(provenance,null,2)+'\n');
  const files=(await walk()).filter(p=>p!=='SHA256SUMS').sort();
  await writeFile(join(root,'SHA256SUMS'),(await Promise.all(files.map(async p=>(await fileSha(p))+'  '+p))).join('\n')+'\n');
  console.log(JSON.stringify({accepted:true,schema:candidate.schema,version:releaseJson.version,manifest:paths.length,checksums:files.length,product_set_sha256:candidate.product_set_sha256}));
  process.exit(0);
}
if(JSON.parse(await readFile(join(root,'current/compiler-release.json'),'utf8')).version!==releaseJson.version)throw Error('current overlay differs from whole release: freeze the new v3 candidate before refreshing whole-product integrity');
const runtimeFiles = (await walk('runtime')).sort();
const admissionFiles = (await walk('admission')).sort();
const agentEvaluationFiles = (await walk('agent-evaluation')).sort();
const rootSkillFiles = (await walk('skills/wasmc-developer')).sort();
rootSkillFiles.push(...await walk('skills/wasmc-lib'));
rootSkillFiles.push(...await walk('skills/wasmc-lib-discovery'));
rootSkillFiles.push(...await walk('skills/wasmc-sdk-discovery'));
const sdkFiles = (await walk('sdk')).sort();
const currentFiles = (await walk('current')).sort();
const standardFiles = (await walk('standard')).sort();
const currentExampleFiles = (await walk('examples/current')).sort();
const libSearchFiles = (await walk('examples/lib-search')).sort();
const channelFiles = (await walk('channels')).sort();
const compatibilityFiles = (await walk('compatibility')).sort();
const catalogFiles = (await walk('catalog')).sort();
const catalogTools = ['scripts/lib-catalog.mjs', 'scripts/wasmc-lib.mjs', 'scripts/refresh-lib-catalog.mjs', 'scripts/test-lib-catalog.mjs', 'scripts/lib-install.mjs', 'scripts/test-lib-install.mjs', 'scripts/validate-lib-install.mjs', 'scripts/lib-route-closure.mjs', 'scripts/test-lib-route-closure.mjs', 'scripts/test-release-candidate-lib-routes.mjs'];
const ciTools = [
  'scripts/ci-suite.mjs',
  'scripts/ci-summary.mjs',
  'scripts/test-ci-reporting.mjs',
  'scripts/release-candidate.mjs',
  'scripts/test-release-channel.mjs',
  'scripts/validate-release-surfaces.mjs',
  'scripts/test-performance-baseline.mjs',
  'scripts/aggregate-native-cli-perf.mjs',
  'scripts/host-https-external-load.mjs',
  'scripts/aggregate-host-external-load.mjs'
];
ciTools.push(
  'scripts/agent-guidance-contract.mjs',
  'scripts/test-agent-guidance.mjs',
  'scripts/validate-sdk-agent-routes.mjs',
  'scripts/wasmc-live-agent-trace-evaluation-v1.mjs',
  'scripts/test-live-agent-trace-evaluation-v1.mjs'
);
ciTools.push(
  'scripts/fresh-agent-learning-v1.mjs',
  'scripts/pi-pre-release-gate-v1.mjs',
  'scripts/run-pi-learning-model-v1.mjs',
  'scripts/test-fresh-agent-learning-v1.mjs',
  'scripts/test-pi-pre-release-gate-v1.mjs',
  'scripts/update-current-compiler.mjs'
);
ciTools.push('scripts/test-library-first.mjs');
const compatibilityTools = ['scripts/core-compatibility.mjs', 'scripts/check-core-compatibility.mjs', 'scripts/test-core-compatibility.mjs'];
const rustWorkspaceFiles = ['Cargo.toml', 'Cargo.lock'];
const releaseSurfaceFiles = [
  'LICENSE',
  'README.md',
  'HOSTING.md',
  'license-policy.json',
  'docs/ASMD.md',
  'docs/RELEASE_SURFACES.md',
  'docs/RELEASE_CHANNELS.md',
  'docs/RELEASE_V020.md',
  'docs/AGENT_DECISION_MODEL.md',
  'release-surfaces.json',
  'release-lib-route-readiness.json',
  'bench/manifest.json',
  'bench/host-external-load.json',
  'host/ARCHITECTURE.md',
  'host/architecture.json',
  'host/manifest.json'
];
const compactRelease = releaseJson.schema === 'wasmc-public-release/v2';
if (!compactRelease && releaseJson.schema !== 'wasmc-public-release/v1') throw new Error('unsupported release schema');
const existing = compactRelease
  ? manifest.artifacts.map((row) => row.path).filter((path) => !['AGENTS.md', 'LANGUAGE.md', 'LIB.md'].includes(path))
  : releaseJson.artifacts.map((row) => row.path);
const discoveredReleasePaths = [...new Set([
  ...existing,
  ...admissionFiles,
  ...agentEvaluationFiles,
  ...runtimeFiles,
  ...rootSkillFiles,
  ...sdkFiles,
  ...currentFiles,
  ...standardFiles,
  ...currentExampleFiles,
  ...libSearchFiles,
  ...channelFiles,
  ...compatibilityFiles,
  ...compatibilityTools,
  ...catalogFiles,
  ...catalogTools,
  ...ciTools,
  ...rustWorkspaceFiles,
  ...releaseSurfaceFiles,
])].sort();
const releasePaths = preserveReleasedInventory
  ? [...new Set(existing)].sort()
  : discoveredReleasePaths;

if (!preserveReleasedInventory && compactRelease) {
  delete releaseJson.artifacts;
  releaseJson.artifact_inventory = {
    path: 'manifest.json',
    integrity: 'SHA256SUMS',
    artifacts: releasePaths.length
  };
} else if (!preserveReleasedInventory) {
  releaseJson.artifacts = await Promise.all(releasePaths.map(async (path) => {
    const bytes = await readFile(join(root, path));
    return { path, bytes: bytes.length, sha256: sha(bytes) };
  }));
}
if (!preserveReleasedInventory) {
  await writeFile(releasePath, `${JSON.stringify(releaseJson, null, 2)}\n`);
}

const publicDocs = ['AGENTS.md', 'LANGUAGE.md', 'HOSTING.md', 'LIB.md'];
const manifestPaths = [...new Set([...publicDocs, ...releasePaths])];
manifest.release_id = `wasmc-v${releaseJson.version}`;
manifest.version = releaseJson.version;
manifest.release_date = versionRow.release_date;
manifest.channel = 'release';
manifest.released = true;
manifest.stable = false;
manifest.tag = releaseJson.tag;
manifest.source_available = false;
manifest.compiler_abi = 'wasmc-core-compiler-abi-v0';
manifest.artifacts = await Promise.all(manifestPaths.map(async (path) => {
  const bytes = await readFile(join(root, path));
  const info = await stat(join(root, path));
  const mode = (info.mode & 0o111) ? '0755' : '0644';
  if (mode !== expectedMode(path)) throw new Error(`artifact mode violates release policy: ${path}`);
  return { path, bytes: bytes.length, mode, sha256: sha(bytes) };
}));
await writeFile(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`);

const runtimeManifestPath = 'runtime/wasmc-runtime-v0/manifest.json';
const runtimeCompilerPath = 'runtime/wasmc-runtime-v0/compiler.wasm';
const runtimeBootstrapPath = 'runtime/wasmc-runtime-v0/bootstrap.mjs';
const compatibilityCompilerPath = 'dist/wasmc_compiler.wasm';
const materials = [
  { uri: 'https://github.com/cbgroom/wasmcrelease.git', digest: { gitCommit: releaseJson.compatibility.public_commit }, role: 'byte-frozen-v0.0.4-compatibility-surface' },
  { uri: 'https://github.com/yxsicd/wasmc.git', digest: { gitCommit: releaseJson.source_commit }, role: `${releaseJson.tag}-integrated-private-authority` },
  { uri: 'https://github.com/cbgroom/wasmcrelease.git', digest: { gitCommit: releaseJson.product_candidate_commit }, role: `${releaseJson.tag}-source-free-runtime-product-candidate` },
  { uri: 'https://github.com/cbgroom/wasmcrelease.git', digest: { gitCommit: releaseJson.evidence_commit }, role: `${releaseJson.tag}-same-candidate-live-evidence` },
  { uri: 'git-tree', digest: { gitTree: releaseJson.source_tree }, role: `${releaseJson.tag}-integrated-private-tree` },
];
const provenance = {
  lib_source_authority: releaseJson.lib_source_authority ?? null,
  staged_product_manifest: releaseJson.staged_product_manifest ?? null,
  staged_qualification: releaseJson.staged_qualification ?? null,
  schema_version: 1,
  predicate_type: 'wasmc.public-release.provenance/v1',
  builder: { node: process.version, machine: arch(), system: platform(), release: osRelease() },
  invocation: { commands: ['node runtime/wasmc-runtime-v0/bootstrap.mjs self-test', 'node scripts/refresh-integrity.mjs', './scripts/validate-maintainer.sh'] },
  materials,
  source: {
    compatibility_public_commit: releaseJson.compatibility.public_commit,
    integrated_private_commit: releaseJson.source_commit,
    integrated_private_tree: releaseJson.source_tree,
    product_candidate_commit: releaseJson.product_candidate_commit,
    evidence_commit: releaseJson.evidence_commit,
    dirty: false,
  },
  subjects: await Promise.all(manifestPaths.map(async (name) => {
    const bytes = await readFile(join(root, name));
    return { name, bytes: bytes.length, digest: { sha256: sha(bytes) } };
  })),
  non_claims: [
    'publisher signature or publisher authenticity',
    'cross-host byte-reproducible compiler-Wasm rebuilding',
    'automatic installation, update, rollback, or authority grant',
    'v0.0.4 compatibility facades rebuilt from the current Runtime source',
  ],
};
await writeFile(provenancePath, `${JSON.stringify(provenance, null, 2)}\n`);

const allFiles = (await walk()).filter((path) => path !== 'SHA256SUMS').sort();
const sums = [];
for (const path of allFiles) sums.push(`${await fileSha(path)}  ${path}`);
await writeFile(join(root, 'SHA256SUMS'), `${sums.join('\n')}\n`);
console.log(`PASS refreshed ${releaseJson.tag}: release=${releasePaths.length} manifest=${manifestPaths.length} checksums=${allFiles.length} preserve_released_inventory=${preserveReleasedInventory}`);
