import { readFile, writeFile, mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { spawnSync } from 'node:child_process';
import { compile, instantiateLib } from '../current/wasmc.mjs';

const binary = resolve(process.argv[2] ?? `sdk/wasmc-native-compiler/target/debug/${process.platform === 'win32' ? 'wasmc.exe' : 'wasmc'}`);
const directory = await mkdtemp(join(tmpdir(), 'wasmc-native-parity-'));
function command(args, options = {}) {
  return spawnSync(binary, args, { timeout: 30000, encoding: 'utf8', ...options });
}
try {
  let parity = 0;
  let execution = 0;
  let nativeExecution = 0;
  let noClobber = 0;
  const cases = [
    ['01_add', ['5', '6'], '17', true],
    ['02_control_flow', ['5', '10'], '10', true],
    ['03_private_function', ['-9'], '10', true],
    ['04_record', ['4', '5'], '9', true],
    ['05_host_import', ['7'], '15', false],
    ['06_if_branch_scope', ['0'], '14', true],
    ['06_if_branch_scope', ['1'], '26', true],
  ];
  for (const [index, [name, args, expectedResult, canRunDirect]] of cases.entries()) {
    const input = resolve(`examples/agent-start/${name}.wasmc`);
    const output = join(directory, `${index}-${name}.wasm`);
    const built = command(['build', input, '-o', output]);
    if (built.status !== 0) throw new Error(`portable build failed: ${built.stderr}`);
    const expected = await compile(await readFile(input, 'utf8'));
    if (!Buffer.from(expected).equals(await readFile(output))) throw new Error(`${name}: byte drift`);
    parity++;

    const clobber = command(['build', input, '-o', output]);
    if (clobber.status === 0 || !Buffer.from(expected).equals(await readFile(output))) throw new Error('portable clobber accepted');
    noClobber++;

    if (!canRunDirect) continue;
    const run = command(['run', input, ...args]);
    if (run.status !== 0 || run.stdout.trim() !== expectedResult) {
      throw new Error(`${name}: Wasmi run mismatch: status=${run.status} stdout=${run.stdout} stderr=${run.stderr}`);
    }
    execution++;

    const native = join(directory, process.platform === 'win32' ? `${index}-${name}.exe` : `${index}-${name}.native`);
    const cache = join(directory, `cache-${index}-${name}`);
    const nativeBuild = command(['build', '--target', 'native', input, '-o', native], {
      env: { ...process.env, WASMC_CACHE_DIR: cache },
    });
    if (nativeBuild.status !== 0) throw new Error(`${name}: native build failed: ${nativeBuild.stderr}`);
    const nativeRun = spawnSync(native, args, { timeout: 30000, encoding: 'utf8' });
    if (nativeRun.status !== 0 || nativeRun.stdout.trim() !== expectedResult) {
      throw new Error(`${name}: native run mismatch: status=${nativeRun.status} stdout=${nativeRun.stdout} stderr=${nativeRun.stderr}`);
    }
    nativeExecution++;

    const nativeClobber = command(['build', '--target', 'native', input, '-o', native], {
      env: { ...process.env, WASMC_CACHE_DIR: cache },
    });
    if (nativeClobber.status === 0) throw new Error(`${name}: native clobber accepted`);
    noClobber++;
  }
  const managedInput = resolve('sdk/wasmc-native-compiler/tests/fixtures/managed-collection.wasmc');
  const managedSource = await readFile(managedInput, 'utf8');
  const app = await instantiateLib(managedSource);
  const counts = [0, 7, 10000];
  for (const count of counts) {
    const expected = [app.exports.run(count)].flat().join(' ');
    const run = command(['run', '--managed', managedInput, String(count)]);
    if (run.status !== 0 || run.stdout.trim() !== expected) {
      throw new Error(`managed collection mismatch: ${run.stderr || run.stdout}`);
    }
  }
  const unapproved = join(directory, 'managed-with-host.wasmc');
  await writeFile(unapproved, `
package local:managed_with_host;
interface host { double: func(value: s32) -> s32; }
interface api {
  run: func(value: s32) -> s32 {
    let mut values: list<s32> = list.new();
    values.push(value);
    return double(value);
  }
}
world app { import host; export api; }
`);
  const managedHost = command(['run', '--managed', unapproved, '7']);
  if (managedHost.status !== 1 || !managedHost.stderr.includes('unresolved App import')) {
    throw new Error(`managed runner accepted a non-CoreLib import: ${managedHost.stderr}`);
  }

  const source = await readFile(resolve('examples/agent-quickstart/pair.wasmc'), 'utf8');
  const largeSource = source.padEnd(2 * 1024 * 1024);
  const largeInput = join(directory, 'large.wasmc');
  const largeOutput = join(directory, 'large.wasm');
  await writeFile(largeInput, largeSource);
  const largeBuild = command(['build', largeInput, '-o', largeOutput]);
  if (largeBuild.status !== 0 || !Buffer.from(await compile(largeSource)).equals(await readFile(largeOutput))) {
    throw new Error(`large-source compiler parity failed: ${largeBuild.stderr}`);
  }
  const sourceBudget = command(['build', largeInput, '-o', join(directory, 'over-source.wasm')], {
    env: { ...process.env, WASMC_COMPILER_SOURCE_BYTES: '1048576' },
  });
  if (sourceBudget.status !== 1 || !sourceBudget.stderr.includes('2097152 bytes (limit 1048576 bytes)')) {
    throw new Error(`source budget was not applied: ${sourceBudget.stderr}`);
  }
  const outputBudget = command(['build', largeInput, '-o', join(directory, 'over-output.wasm')], {
    env: { ...process.env, WASMC_COMPILER_OUTPUT_BYTES: '1' },
  });
  if (outputBudget.status !== 1 || !outputBudget.stderr.includes('output limit exceeded: 49 bytes (limit 1 bytes)')) {
    throw new Error(`output budget was not applied: ${outputBudget.stderr}`);
  }
  console.log(JSON.stringify({
    accepted: true,
    byte_parity_cases: parity,
    wasmi_run_cases: execution,
    native_execution_cases: nativeExecution,
    no_clobber_cases: noClobber,
    managed_run_cases: counts.length,
    managed_import_rejections: 1,
    large_source_bytes: Buffer.byteLength(largeSource),
    compiler_budget_rejections: 2,
  }));
} finally {
  await rm(directory, { recursive: true, force: true });
}
