#!/usr/bin/env node
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { closeSync, existsSync, mkdirSync, openSync, readFileSync, writeFileSync } from 'node:fs';
import { hostname, release, type } from 'node:os';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const repo = fileURLToPath(new URL('../', import.meta.url));
const runtimePath = 'runtime/wasmc-runtime-v0';
const oraclePath = 'scripts/assert-runtime-output.mjs';
const branchPath = 'examples/agent-start/06_if_branch_scope.wasmc';
const hash = bytes => createHash('sha256').update(bytes).digest('hex');
const read = path => readFileSync(path);
const writeJson = (path, value) => writeFileSync(path, JSON.stringify(value, null, 2) + '\n');

const [carrierCommit, compilerPin, outputPath, rehearsalCompiler, ...extra] = process.argv.slice(2);
assert.ok(outputPath && !extra.length,
  'usage: qualify-runtime-carrier.mjs CARRIER_COMMIT COMPILER_SHA256 ABSENT_OUTPUT_DIRECTORY [REHEARSAL_COMPILER_WASM]');
assert.match(carrierCommit ?? '', /^[0-9a-f]{40}$/);
assert.match(compilerPin ?? '', /^[0-9a-f]{64}$/);
const carrierManifest = JSON.parse(execFileSync('git', ['show', carrierCommit + ':' + runtimePath + '/manifest.json'], { cwd: repo }));
assert.equal(carrierManifest.schema, 'wasmc.runtime-package/v0');
const payload = Object.keys(carrierManifest.files).sort();
assert.ok(payload.includes('compiler.wasm'));
for (const path of payload) assert.ok(path.split('/').every(part => /^[a-zA-Z0-9][a-zA-Z0-9_.-]*$/.test(part)));
const paths = ['LICENSE', oraclePath, branchPath, runtimePath + '/manifest.json', ...payload.map(path => runtimePath + '/' + path)].sort();
const output = resolve(outputPath);
mkdirSync(output);
const archive = join(output, 'wasmc-runtime-source-free.tar');
const seed = rehearsalCompiler ? join(output, 'runtime-baseline.tar') : archive;

function gitArchive(path, options) {
  const descriptor = openSync(path, 'wx');
  try {
    execFileSync('git', options, { cwd: repo, stdio: ['ignore', descriptor, 'pipe'] });
  } finally {
    closeSync(descriptor);
  }
}

gitArchive(seed, ['archive', '--format=tar', carrierCommit, '--', ...paths]);

function extract(path, destination) {
  mkdirSync(destination);
  execFileSync('tar', ['-xf', path, '-C', destination]);
  assert.equal(existsSync(join(destination, '.git')), false);
}

function verifyPackage(deployment, expectedCompiler) {
  const runtime = join(deployment, runtimePath);
  const manifest = JSON.parse(read(join(runtime, 'manifest.json')));
  assert.equal(manifest.schema, carrierManifest.schema);
  assert.deepEqual(Object.keys(manifest.files).sort(), payload);
  for (const [path, record] of Object.entries(manifest.files)) {
    const bytes = read(join(runtime, path));
    assert.equal(bytes.length, record.bytes, path);
    assert.equal(hash(bytes), record.sha256, path);
  }
  const compiler = manifest.compiler.file;
  assert.deepEqual(compiler, manifest.files['compiler.wasm']);
  assert.equal(compiler.sha256, expectedCompiler);
  return compiler;
}

if (rehearsalCompiler) {
  const seedPath = join(output, 'seed');
  extract(seed, seedPath);
  verifyPackage(seedPath, carrierManifest.compiler.file.sha256);
  const bytes = read(rehearsalCompiler);
  assert.equal(hash(bytes), compilerPin, 'rehearsal compiler digest');
  const compiler = { path: 'compiler.wasm', bytes: bytes.length, sha256: compilerPin };
  carrierManifest.compiler.file = compiler;
  carrierManifest.files['compiler.wasm'] = compiler;
  writeFileSync(join(seedPath, runtimePath, compiler.path), bytes);
  writeJson(join(seedPath, runtimePath, 'manifest.json'), carrierManifest);
  // Use a separate object store to get a deterministic payload tree without
  // writing any rehearsal files into the product checkout or its index.
  const objectStore = join(output, 'objects.git');
  execFileSync('git', ['init', '--bare', '--quiet', objectStore]);
  const gitArgs = ['--git-dir=' + objectStore, '--work-tree=' + seedPath];
  execFileSync('git', [...gitArgs, '-c', 'core.autocrlf=false', 'add', '--', ...paths]);
  const tree = execFileSync('git', [...gitArgs, 'write-tree'], { encoding: 'utf8' }).trim();
  const archiveTime = execFileSync('git', ['show', '-s', '--format=%cI', carrierCommit],
    { cwd: repo, encoding: 'utf8' }).trim();
  gitArchive(archive, [...gitArgs, 'archive', '--format=tar', '--mtime=' + archiveTime, tree]);
}

const deploy = join(output, 'deployment');
extract(archive, deploy);
const compiler = verifyPackage(deploy, compilerPin);
const archiveBytes = read(archive);
const archivePin = hash(archiveBytes);
const runtime = join(deploy, runtimePath);
const branchOracle = join(output, 'branch-oracle.mjs');
writeFileSync(branchOracle, [
  "import assert from 'node:assert/strict';",
  "import { readFileSync } from 'node:fs';",
  "const module = new WebAssembly.Module(readFileSync(process.argv[2]));",
  "assert.deepEqual(WebAssembly.Module.imports(module), []);",
  "const { run } = new WebAssembly.Instance(module).exports;",
  "const results = [run(0), run(1)];",
  "assert.deepEqual(results, [14, 26]);",
  "console.log(JSON.stringify({ accepted: true, branch_results: results }));",
].join('\n') + '\n', { flag: 'wx' });

const runtimes = ['node', 'bun', 'deno'];
for (const name of runtimes) {
  const executable = execFileSync('which', [name], { encoding: 'utf8' }).trim();
  const prefix = name === 'deno' ? ['run', '--allow-read', '--allow-write'] : [];
  const bootstrap = join(runtime, 'bootstrap.mjs');
  const mainOutput = join(output, name + '-add.wasm');
  const branchOutput = join(output, name + '-branch.wasm');
  const commands = [
    [bootstrap, 'self-test'],
    [bootstrap, 'compile', '--input', 'examples/add.wasmc', '--output', mainOutput],
    [join(deploy, oraclePath), mainOutput],
    [bootstrap, 'compile', '--input', join(deploy, branchPath), '--output', branchOutput],
    [branchOracle, branchOutput],
  ];
  const actual = commands.map((args, index) => {
    const result = spawnSync(executable, [...prefix, ...args], { cwd: runtime, timeout: 60000 });
    writeFileSync(join(output, name + '-' + (index + 1) + '.stdout'), result.stdout ?? '');
    writeFileSync(join(output, name + '-' + (index + 1) + '.stderr'), result.stderr ?? '');
    if (result.error) throw result.error;
    assert.equal(result.status, 0, name + ' step ' + (index + 1) + ': ' + result.stderr);
    return result;
  });
  const self = JSON.parse(actual[0].stdout);
  const compiled = JSON.parse(actual[1].stdout);
  const branch = JSON.parse(actual[4].stdout);
  assert.equal(self.accepted, true);
  assert.equal(self.runtime, name);
  assert.equal(self.compiler_bytes, compiler.bytes);
  assert.equal(compiled.accepted, true);
  assert.equal(compiled.runtime, name);
  assert.equal(compiled.output_bytes, 44);
  assert.equal(read(mainOutput).length, 44);
  assert.match(actual[2].stdout.toString(), /run\(6,18\)=42/);
  assert.deepEqual(branch.branch_results, [14, 26]);
  writeJson(join(output, name + '-self-test.json'), {
    ...self,
    candidate_commit: rehearsalCompiler ? null : carrierCommit,
    compiler_sha256: compilerPin,
    runtime_version: execFileSync(executable, ['--version'], { encoding: 'utf8' }).split('\n')[0],
    host: { hostname: hostname(), uname: execFileSync('uname', ['-smr'], { encoding: 'utf8' }).trim() },
    tool_source: { provider: 'local-executable', command: name, executable_sha256: hash(read(executable)) },
    executed_at_utc: new Date().toISOString(),
    source_free_package: { archive_sha256: archivePin, git_metadata_present: false, private_source_checked_out: false,
      origin: rehearsalCompiler ? 'Runtime subset with a pinned rehearsal compiler' : 'Exact Runtime subset from the selected carrier commit' },
    execution: { self_test: true, compile: true, compile_output_bytes: compiled.output_bytes,
      wasm_validate: true, instantiate: true, oracle_export: 'run', oracle_args: [6, 18], oracle_result: 42,
      branch_inputs: [0, 1], branch_results: branch.branch_results },
    evidence: { actual_steps: actual.map(({ status, stdout, stderr }, index) => ({
      host: name, step: index + 1, exit: status, stdout_sha256: hash(stdout), stderr_sha256: hash(stderr),
    })), branch_source_sha256: hash(read(join(deploy, branchPath))) },
  });
}
const report = { accepted: true, carrier_commit: carrierCommit, candidate_commit: rehearsalCompiler ? null : carrierCommit,
  compiler_sha256: compilerPin, compiler_bytes: compiler.bytes, source_free_archive_sha256: archivePin,
  archive_bytes: archiveBytes.length, runtimes, executed_steps: runtimes.length * 5, formal_release: false };
writeJson(join(output, 'runtime-qualification.json'), report);
console.log(JSON.stringify(report));
