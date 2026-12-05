import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtemp, readFile, realpath, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { checkedCurrentCatalog, hash } from './current-lib-release-v3.mjs';
import { inspectInstalledStd } from './installed-std.mjs';

const client = `
#![no_std]
use wasmc_std_core::{base64, bytes};

#[panic_handler]
fn panic(_: &core::panic::PanicInfo<'_>) -> ! {
    core::arch::wasm32::unreachable()
}

#[unsafe(no_mangle)]
pub extern "C" fn verify_std() -> u32 {
    let source = bytes::new();
    let encoded = bytes::new();
    let decoded = bytes::new();
    let invalid = bytes::new();
    bytes::push(&invalid, b'?');
    for value in *b"abc" {
        bytes::push(&source, value);
    }
    let encode_ok = base64::try_encode_standard(&source, &encoded);
    let encoded_ok = bytes::len(&encoded) == 4 &&
        b"YWJj".iter().enumerate()
            .all(|(index, &value)| bytes::byte_at(&encoded, index as u32) == Some(value));
    let decode_ok = base64::try_decode_standard(&encoded, &decoded);
    let decoded_ok = bytes::eq(&source, &decoded);
    let invalid_rejected = !base64::try_decode_standard(&invalid, &decoded);
    u32::from(encode_ok && encoded_ok && decode_ok && decoded_ok && invalid_rejected)
}
`;

function rustIdentifier(witName) {
  const identifier = witName.replaceAll('-', '_');
  assert.match(identifier, /^[a-z_][a-z0-9_]*$/);
  return identifier;
}

function verifyPublicFunctions(plan) {
  const namespaces = new Map(plan.namespaces.map(({ id, name }) => [id, rustIdentifier(name)]));
  const lines = plan.bindings.map(binding => {
    assert.equal(binding.public_kind, 'freestanding');
    const name = binding.public_function.match(/^\[freestanding\](.+)$/)?.[1];
    const namespace = namespaces.get(binding.namespace_id);
    assert.ok(name && namespace);
    return `    let _ = wasmc_std_core::${namespace}::${rustIdentifier(name)};`;
  });
  return '\n#[allow(dead_code)]\nfn verify_public_functions() {\n' + lines.join('\n') + '\n}\n';
}

const [catalogPath, catalogSha256, destination, rustcPath, preparerPath, preparerSha256, ...extra] =
  process.argv.slice(2);
assert.ok(catalogPath && destination && rustcPath && Boolean(preparerPath) === Boolean(preparerSha256) &&
  !extra.length, 'usage: verify-installed-std-rust-core.mjs CATALOG CATALOG_SHA256 DESTINATION RUSTC [PREPARER PREPARER_SHA256]');
const catalogBytes = await readFile(catalogPath);
const catalog = checkedCurrentCatalog(catalogBytes, catalogSha256);
const request = catalog.packages.find(row => row.id === 'wasmc-std');
const installed = await inspectInstalledStd({ catalogBytes, catalogSha256, request, destination });
const sdk = installed.readRustCoreSdk();
assert.equal(sdk.crate, 'wasmc-std-core');
assert.match(Buffer.from(sdk.cargo).toString('utf8'), /^edition\s*=\s*"2024"\s*$/m);
const plan = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(installed.planBytes));
const hasPackedBytes = plan.bindings.some(row => row.adapter_kind === 'result-byte-list-i64-status-v0');
assert.equal(Boolean(preparerPath), hasPackedBytes, 'the installed packed-byte SDK requires the pinned Rust Core caller preparer');
const preparer = preparerPath && await realpath(preparerPath);
if (preparer) {
  assert.match(preparerSha256, /^[0-9a-f]{64}$/);
  assert.equal(hash(await readFile(preparer)), preparerSha256, 'Rust Core caller preparer digest');
}
const rustc = resolve(rustcPath);
const runRustc = args => execFileSync(rustc, args, { stdio: ['ignore', 'pipe', 'pipe'], timeout: 60000 });
const rustcVersion = runRustc(['--version']).toString('utf8').trim();
const stage = await mkdtemp(join(tmpdir(), 'wasmc-installed-rust-core-'));
try {
  const sdkSource = join(stage, 'lib.rs');
  const clientSource = join(stage, 'client.rs');
  const library = join(stage, 'libwasmc_std_core.rlib');
  const caller = join(stage, 'client.wasm');
  await writeFile(sdkSource, sdk.source);
  await writeFile(clientSource, client + verifyPublicFunctions(plan));
  const flags = ['--target', 'wasm32-unknown-unknown', '--edition=2024', '-C', 'opt-level=s', '-C', 'panic=abort'];
  runRustc([...flags, '--crate-name', 'wasmc_std_core', '--crate-type', 'rlib', sdkSource, '-o', library]);
  runRustc([...flags, '--crate-type', 'cdylib', '--extern', 'wasmc_std_core=' + library, clientSource, '-o', caller]);

  const callerBytes = await readFile(caller);
  const module = new WebAssembly.Module(callerBytes);
  const imports = WebAssembly.Module.imports(module);
  assert.ok(imports.length > 0 && imports.every(row => row.kind === 'function' && row.module === sdk.module),
    'Rust caller must use the exact installed Std module');
  const { bindings, core } = installed.instantiateCore();
  const guest = new WebAssembly.Instance(module, { [sdk.module]: bindings.get(sdk.module) });
  assert.equal(guest.exports.verify_std(), 1);
  const warmMemory = core.memory.buffer.byteLength;
  for (let trial = 1; trial < 256; trial++) assert.equal(guest.exports.verify_std(), 1);
  assert.equal(core.memory.buffer.byteLength, warmMemory);
  const bulk = preparer ? await verifyBulk(library, flags) : undefined;
  console.log(JSON.stringify({ accepted: true, installed_std_version: request.version, edition: 2024,
    rustc: rustcVersion, core_sha256: installed.coreSha256, sdk_source_sha256: hash(sdk.source),
    sdk_public_functions_compiled: plan.bindings.length, caller_sha256: hash(callerBytes),
    base64_rounds: 256, invalid_input_rejected: true, provider_memory_stable: true, bulk }));
} finally {
  await rm(stage, { recursive: true, force: true });
}

async function verifyBulk(library, flags) {
  const source = fileURLToPath(new URL('./fixtures/installed-std-rust-bulk.rs', import.meta.url));
  const raw = join(stage, 'bulk-raw.wasm');
  const prepared = join(stage, 'bulk-prepared.wasm');
  runRustc([...flags, '-C', 'strip=symbols', '--crate-type', 'cdylib',
    '--extern', 'wasmc_std_core=' + library, source, '-o', raw]);
  const root = await realpath(join(destination, request.root));
  execFileSync(preparer, [root, request.manifest_sha256, raw, prepared],
    { stdio: ['ignore', 'pipe', 'pipe'], timeout: 60000 });

  const rawBytes = await readFile(raw);
  const preparedBytes = await readFile(prepared);
  assert.notEqual(hash(rawBytes), hash(preparedBytes), 'bulk caller requires Core multi-value binding adaptation');
  const rawModule = new WebAssembly.Module(rawBytes);
  const preparedModule = new WebAssembly.Module(preparedBytes);
  const { bindings, core } = installed.instantiateCore();
  const imports = Object.fromEntries(bindings);
  const identity = ({ kind, module, name }) => [kind, module, name];
  const preparedImports = WebAssembly.Module.imports(preparedModule);
  assert.deepEqual(preparedImports.map(identity), WebAssembly.Module.imports(rawModule).map(identity));
  assert.ok(preparedImports.every(({ kind, module, name }) =>
    kind === 'function' && typeof bindings.get(module)?.[name] === 'function'));
  assert.throws(() => new WebAssembly.Instance(rawModule, imports), WebAssembly.LinkError);

  let chunksUntilFailure = 0;
  let droppedLists = 0;
  const coreAllocation = 0x100;
  imports[installed.providerModule] = {
    ...core,
    list_u8_extend_chunk_le(...args) {
      if (chunksUntilFailure && --chunksUntilFailure === 0) return coreAllocation;
      return core.list_u8_extend_chunk_le(...args);
    },
    list_drop(...args) {
      droppedLists++;
      return core.list_drop(...args);
    },
  };
  const { exports } = new WebAssembly.Instance(preparedModule, imports);
  const inputBytes = 16_777_219;
  assert.equal(exports.qualify(inputBytes), inputBytes * 2);
  const dropsBefore = droppedLists;
  chunksUntilFailure = 2;
  assert.equal(exports.qualify_staging_failure(), 18);
  assert.equal(chunksUntilFailure, 0);
  assert.equal(droppedLists - dropsBefore, 4);
  return {
    input_bytes: inputBytes, retained_bytes: inputBytes * 2, checked_widths: [16, 32, 64],
    both_byte_orders: true, out_of_bounds_atomic: true, staging_allocation_failure_atomic: true,
    original_buffer_retry: true, temporary_owners_dropped: droppedLists - dropsBefore, raw_caller_rejected: true,
    caller_sha256: hash(preparedBytes), preparer_sha256: preparerSha256,
  };
}
