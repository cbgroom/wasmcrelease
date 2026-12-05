import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {currentProductReader,hash,resolveCurrentPackage} from '../../scripts/current-lib-release-v3.mjs';
import {inspectInstalledStd} from '../../scripts/installed-std.mjs';
import {pinnedStdInstallCatalog} from '../../scripts/std-replacement-overlay.mjs';

const args=process.argv.slice(2);
assert.ok(args.length===0 || args.length===2 && args[0]==='--installed' && args[1]);
const installed=args.length?resolve(args[1]):null;
const readBundled=currentProductReader(fileURLToPath(new URL('../../',import.meta.url)));
const catalogBytes=readBundled('catalog/libs-current-v2.json');
const {catalog,sha256:catalogPin,replacingStd}=pinnedStdInstallCatalog(catalogBytes,readBundled);
const std=catalog.packages.find(row=>row.id==='wasmc-std');

async function openSuccessorCore() {
  const root = await inspectInstalledStd({
    catalogBytes, catalogSha256: catalogPin, request: std,
    destination: installed, readInstalled: installed ? undefined : readBundled,
  });
  return { ...root.instantiateCore(), artifactSha256: root.coreSha256, importModule: root.providerModule };
}

function openLegacyCore() {
  const read = installed ? path => readFileSync(resolve(installed, path)) : readBundled;
  if (installed) resolveCurrentPackage(catalogBytes, catalogPin, std, read);
  const libBytes = read(std.root + '/artifact.wasm');
  const providerBytes = readBundled('current/lib_core.wasm');
  const providerPins = new Map([
    ['0.0.30','1fac280b1d3f2d82399e61e49fcb47f1c6ffc6c3d5b3b27e5d98059952fefabd'],
    ['0.0.31','8231aba425ef1bb0aa07a760ff4c77917e247382ef73a41408db6b6b1cb40b1e'],
    ['0.0.32','8231aba425ef1bb0aa07a760ff4c77917e247382ef73a41408db6b6b1cb40b1e'],
    ['0.0.33','8231aba425ef1bb0aa07a760ff4c77917e247382ef73a41408db6b6b1cb40b1e'],
    ['0.0.34','8231aba425ef1bb0aa07a760ff4c77917e247382ef73a41408db6b6b1cb40b1e'],
    ['0.0.35','8231aba425ef1bb0aa07a760ff4c77917e247382ef73a41408db6b6b1cb40b1e'],
  ]);
  assert.equal(hash(providerBytes), providerPins.get(catalog.version));
  const artifactSha256 = hash(libBytes);
  assert.equal(artifactSha256, std.delivery.artifact.sha256);
  const providerModule = new WebAssembly.Module(providerBytes);
  assert.deepEqual(WebAssembly.Module.imports(providerModule), []);
  const core = new WebAssembly.Instance(providerModule, {}).exports;
  assert.equal(core.provider_domain_init(127, 7), 0);
  const libModule = new WebAssembly.Module(libBytes);
  const imports = WebAssembly.Module.imports(libModule);
  const importModule = 'wasmc:lib/wasmc.lib_managed_object_heap@4.9.0';
  assert.ok(imports.length > 0 && imports.every(row => row.module === importModule));
  const library = new WebAssembly.Instance(libModule, { [importModule]: core }).exports;
  assert.equal(library.std_init(), 0);
  return { core, std: library, artifactSha256, importModule };
}

const { core, std: lib, artifactSha256, importModule } = await (replacingStd ? openSuccessorCore() : openLegacyCore());

const readBuffer = handle => {
  const length = Number(lib.std_bytes_len(handle));
  return Uint8Array.from({ length }, (_, index) => {
    const option = lib.std_bytes_byte_at(handle, index);
    assert.equal(option >> 32n, 1n);
    return Number(option & 0xffn);
  });
};
const makeBuffer = bytes => {
  const handle = lib.std_bytes_new();
  for (const byte of bytes) assert.equal(lib.std_bytes_push(handle, byte), 0);
  return handle;
};

const rounds=256;
let explicitDrops=0;
let providerBytesAfterWarmup;
for(let round=0;round<rounds;round++) {
  const input=makeBuffer(new TextEncoder().encode('abc'));
  const encoded=makeBuffer([]),decoded=makeBuffer([]),invalid=makeBuffer([63]);
  assert.equal(lib.std_base64_try_encode_standard(input,encoded),1n);
  assert.equal(new TextDecoder().decode(readBuffer(encoded)),'YWJj');
  assert.equal(lib.std_base64_try_decode_standard(encoded,decoded),1n);
  assert.equal(new TextDecoder().decode(readBuffer(decoded)),'abc');
  assert.equal(lib.std_base64_try_decode_standard(invalid,decoded),0n);
  for(const handle of [invalid,decoded,encoded,input]) {
    assert.equal(lib.std_bytes_drop(handle),0);explicitDrops++;
  }
  if(round===0)providerBytesAfterWarmup=core.memory.buffer.byteLength;
  assert.equal(core.memory.buffer.byteLength,providerBytesAfterWarmup);
}

console.log(JSON.stringify({
  accepted: true,
  installed_root_verified:installed!==null, rounds, explicit_drops:explicitDrops, invalid_input_rejected:true, persistent_provider_memory_bytes:providerBytesAfterWarmup,
  package: `wasmc:std@${std.version}`,
  apis: [
    `wasmc:std@${std.version}/base64#try-encode-standard`,
    `wasmc:std@${std.version}/base64#try-decode-standard`
  ],
  artifact_sha256: artifactSha256,
  import_module: importModule,
  input_utf8: 'abc',
  encoded_utf8: 'YWJj',
  decoded_utf8: 'abc'
}));
