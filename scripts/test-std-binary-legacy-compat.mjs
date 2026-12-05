import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { compileLib } from '../current/index.mjs';
import { createCanonicalHostCompiler } from '../current/canonical-host.mjs';
import { pinnedCurrentCatalog } from './current-lib-release-v3.mjs';
import { openInstalledStd } from './installed-std.mjs';

const [baselineDirectory, installedStd, compilerPath, compilerPin, ...extra] = process.argv.slice(2);
assert.ok(baselineDirectory && installedStd && compilerPath && !extra.length,
  'usage: test-std-binary-legacy-compat.mjs V035_TREE INSTALLED_STD_152 COMPILER_WASM COMPILER_SHA256');
assert.match(compilerPin ?? '', /^[a-f0-9]{64}$/);

const sha = bytes => createHash('sha256').update(bytes).digest('hex');
function pinned(path, digest) {
  const bytes = readFileSync(path);
  assert.equal(sha(bytes), digest, path);
  return bytes;
}

const compiler = pinned(compilerPath, compilerPin);
const releasedCompilerPin = '644185647d0a1c5c1ce823e9534f10dcf6fe2733498292f004fbdf4b7c448d20';
const stdCorePin = 'f9eb082ac6bfeb0434453aef185341d5d809d0465f32ee6a7cefe89ae8457f69';
const coreLibPin = '8231aba425ef1bb0aa07a760ff4c77917e247382ef73a41408db6b6b1cb40b1e';
const planPin = 'bc8b6e77cb7da320bd761d97a6a7ed624067bcbc3801031c43b650ea2b63a1bc';
const coreLib = pinned(join(baselineDirectory, 'current/lib_core.wasm'), coreLibPin);
const stdCore = pinned(join(installedStd, 'artifact.wasm'), stdCorePin);
const plan = pinned(join(installedStd, 'typed-resource-plan.json'), planPin);
const source = `
package local:std_binary_legacy;
interface app {
  run: func(value: u8) -> u32 {
    let input: own<byte_buffer> = bytes::new();
    let encoded: own<byte_buffer> = bytes::new();
    let decoded: own<byte_buffer> = bytes::new();
    bytes::push(input, value);
    if (!base64::try_encode_standard(input, encoded)) { return 0; }
    if (!base64::try_decode_standard(encoded, decoded)) { return 0; }
    if (!bytes::eq(input, decoded)) { return 0; }
    return bytes::len(encoded);
  }
}
world app { export app; }
`;

const bundle = await compileLib(source, { plan, compilerWasmBytes: compiler, libWasmBytes: stdCore });
const provider = new WebAssembly.Instance(new WebAssembly.Module(coreLib));
assert.equal(provider.exports.provider_domain_init(127, 7), 0);
const stdModule = 'wasmc:lib/wasmc.std@1.5.2';
const library = new WebAssembly.Instance(new WebAssembly.Module(stdCore), {
  'wasmc:lib/wasmc.lib_managed_object_heap@4.9.0': provider.exports,
});
assert.equal(library.exports.std_init(), 0);
const app = new WebAssembly.Module(bundle.appWasm);
const expectedImports = [
  'std_base64_try_decode_standard', 'std_base64_try_encode_standard',
  'std_bytes_drop', 'std_bytes_eq', 'std_bytes_len', 'std_bytes_new', 'std_bytes_push',
];
const imports = WebAssembly.Module.imports(app);
assert.deepEqual(
  imports.map(({ module, name, kind }) => `${module}.${name}:${kind}`).sort(),
  expectedImports.map(name => `${stdModule}.${name}:function`),
);
const instance = new WebAssembly.Instance(app, { [stdModule]: library.exports });
instance.exports.__wasmc_managed_init?.();
for (let byte = 0; byte < 256; byte++) assert.equal(instance.exports.run(byte), 4, 'byte ' + byte);

const catalogBytes = readFileSync(join(baselineDirectory, 'catalog/libs-current-v2.json'));
const { catalog, sha256: catalogSha256 } = pinnedCurrentCatalog(catalogBytes);
const request = catalog.packages.find(row => row.id === 'wasmc-std');
assert.equal(request.version, '1.5.2');
const installRoot = join(installedStd, '..', '..', '..');
const installation = {
  catalogBytes, catalogSha256, request, destination: installRoot,
};
const compilerOptions = { compilerWasmBytes: compiler };
const invalidProvider = Uint8Array.from(coreLib);
invalidProvider[invalidProvider.length - 1] ^= 1;
await assert.rejects(openInstalledStd({
  ...installation, readProvider: digest => {
    assert.equal(digest, coreLibPin);
    return invalidProvider;
  },
}, compilerOptions), /installed Std CoreLib dependency mismatch/);
await assert.rejects(openInstalledStd({
  ...installation,
  readInstalled: path => {
    const bytes = readFileSync(join(installRoot, path));
    if (path.endsWith('/typed-resource-plan.json')) bytes[0] ^= 1;
    return bytes;
  },
}, compilerOptions), /Expected values to be strictly equal/);
const installed = await openInstalledStd(installation, compilerOptions);
try {
  const first = installed.instantiate(source);
  const second = installed.instantiate(source);
  for (let byte = 0; byte < 256; byte++) {
    assert.equal(first.exports.run(byte), 4, 'first installed Store byte ' + byte);
    assert.equal(second.exports.run(byte), 4, 'second installed Store byte ' + byte);
  }
} finally {
  installed.dispose();
}

const fixture = 'examples/current/canonical-checked-results-v2/';
const profilePath = join(baselineDirectory, fixture, 'checked-profile.json');
const profile = JSON.parse(readFileSync(profilePath));
const expected = JSON.parse(readFileSync(join(baselineDirectory, fixture, 'expected.json')));
assert.equal(profile.version, '0.0.35');
assert.equal(expected.compiler_sha256, releasedCompilerPin);
const load = descriptor => pinned(join(baselineDirectory, descriptor.path), descriptor.sha256);
const loadTuple = tuple => Object.fromEntries(Object.entries(tuple).map(([field, descriptor]) =>
  [field, load(descriptor)]));
const hostSource = readFileSync(join(baselineDirectory, fixture, 'ordinary.wasmc'), 'utf8');
const activation = JSON.parse(readFileSync(join(baselineDirectory, fixture, 'activation.json')));
assert.equal(sha(hostSource), activation.source_sha256);
const canonical = await createCanonicalHostCompiler(compiler);
let frame;
try {
  frame = await canonical.compile({
    source: hostSource, activation: Buffer.from(JSON.stringify(activation)),
    entry: loadTuple(profile.entry),
    operations: loadTuple(profile.operations),
    libCore: load(profile.libCore),
    libWit: load(profile.libWit),
    template: load(profile.template),
  });
} finally {
  canonical.dispose();
}
assert.equal(frame.modules.size, expected.modules.length);
for (const row of expected.modules) {
  assert.equal(sha(frame.modules.get(row.path)), row.sha256, row.path);
}
assert.equal(sha(frame.frame), expected.frame_sha256, 'released checked-result frame drift');

console.log(JSON.stringify({
  accepted: true,
  compiler_sha256: compilerPin,
  released_compiler_control: compilerPin === releasedCompilerPin,
  installed_std: '1.5.2',
  installed_std_core_sha256: stdCorePin,
  installed_std_calls: 256,
  verified_installed_std_calls: 512,
  installed_std_rejected_wrong_provider: true,
  installed_std_rejected_corrupt_plan: true,
  app_sha256: sha(bundle.appWasm),
  legacy_canonical_modules_byte_identical: frame.modules.size,
  legacy_frame_sha256: sha(frame.frame),
}));
