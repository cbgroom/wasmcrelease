import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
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

const [catalogPath, catalogSha256, destination, rustcPath, ...extra] = process.argv.slice(2);
assert.ok(catalogPath && destination && rustcPath && !extra.length,
  'usage: verify-installed-std-rust-core.mjs CATALOG CATALOG_SHA256 DESTINATION RUSTC');
const catalogBytes = await readFile(catalogPath);
const catalog = checkedCurrentCatalog(catalogBytes, catalogSha256);
const request = catalog.packages.find(row => row.id === 'wasmc-std');
const installed = await inspectInstalledStd({ catalogBytes, catalogSha256, request, destination });
const sdk = installed.readRustCoreSdk();
assert.equal(sdk.crate, 'wasmc-std-core');
assert.match(Buffer.from(sdk.cargo).toString('utf8'), /^edition\s*=\s*"2024"\s*$/m);
const plan = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(installed.planBytes));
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
  console.log(JSON.stringify({ accepted: true, installed_std_version: request.version, edition: 2024,
    rustc: rustcVersion, core_sha256: installed.coreSha256, sdk_source_sha256: hash(sdk.source),
    sdk_public_functions_compiled: plan.bindings.length, caller_sha256: hash(callerBytes),
    base64_rounds: 256, invalid_input_rejected: true, provider_memory_stable: true }));
} finally {
  await rm(stage, { recursive: true, force: true });
}
