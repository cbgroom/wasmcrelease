import assert from 'node:assert/strict';
import { readFile, realpath } from 'node:fs/promises';
import { createCompiler, inspectWasm } from '../current/index.mjs';
import { currentProductReader, hash, resolveCurrentPackage } from './current-lib-release-v3.mjs';

let nextStoreNonce = 1;

async function bundledCoreLib(digest) {
  assert.match(digest, /^[0-9a-f]{64}$/);
  const current = await readFile(new URL('../current/lib_core.wasm', import.meta.url));
  if (hash(current) === digest) return current;
  return readFile(new URL('../current/corelib/' + digest + '.wasm', import.meta.url));
}

function functionImports(module, bindings) {
  const imports = Object.create(null);
  for (const { module: name, name: field, kind } of WebAssembly.Module.imports(module)) {
    const binding = bindings.get(name)?.[field];
    assert.ok(kind === 'function' && typeof binding === 'function',
      'unbound Std Core function: ' + name + '.' + field);
    imports[name] ??= Object.create(null);
    imports[name][field] = binding;
  }
  return imports;
}

export async function inspectInstalledStd({
  catalogBytes, catalogSha256, request, destination, readInstalled, readProvider = bundledCoreLib,
}) {
  assert.equal(request.id, 'wasmc-std');
  const read = readInstalled ?? currentProductReader(await realpath(destination));
  const files = new Map();
  const lock = resolveCurrentPackage(catalogBytes, catalogSha256, request, path => {
    const bytes = Uint8Array.from(read(path));
    files.set(path, bytes);
    return bytes;
  });
  assert.equal(lock.profile, 'resource');
  assert.equal(lock.delivery.kind, 'wasm-core-component');
  const rootFile = path => files.get(lock.root + '/' + path);
  const manifestBytes = rootFile('lib.json');
  assert.equal(hash(manifestBytes), lock.manifest_sha256, 'installed Std manifest digest');
  const manifest = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(manifestBytes));
  assert.equal(manifest.id, lock.id);
  assert.equal(manifest.version, lock.version);
  function payload(descriptor, requireSize = true) {
    assert.ok(descriptor, 'installed Std payload descriptor is required');
    const bytes = rootFile(descriptor.path);
    assert.ok(bytes && (bytes.length === descriptor.bytes || (!requireSize && descriptor.bytes === undefined)) &&
      hash(bytes) === descriptor.sha256,
      'installed Std payload mismatch: ' + descriptor.path);
    return bytes;
  }
  const planBytes = payload(manifest.typed_resource_plan);
  const plan = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(planBytes));
  const packagePlan = plan.input.package;
  assert.equal(packagePlan.version, lock.version);
  assert.equal(packagePlan.artifact_sha256, manifest.artifact.sha256);
  assert.equal(lock.delivery.artifact.sha256, manifest.artifact.sha256);
  assert.equal(packagePlan.dependencies.length, 1, 'Std requires a single CoreLib provider');
  const dependency = packagePlan.dependencies[0];
  const providerBytes = await readProvider(dependency.artifact_sha256);
  assert.ok(providerBytes instanceof Uint8Array &&
    providerBytes.length === dependency.artifact_bytes && hash(providerBytes) === dependency.artifact_sha256,
    'installed Std CoreLib dependency mismatch');
  const provider = inspectWasm(providerBytes);
  assert.equal(provider.imports.length, 0, 'Std CoreLib must be import-free');
  const library = inspectWasm(payload(manifest.artifact));
  assert.deepEqual(
    library.imports.map(({ module, name, kind }) => [module, name, kind]).sort(),
    dependency.imports.map(({ name }) => [dependency.module, name, 'function']).sort(),
    'installed Std Core imports differ from its dependency plan',
  );

  return Object.freeze({
    planBytes,
    coreSha256: manifest.artifact.sha256,
    providerModule: dependency.module,
    componentBytes: payload(manifest.component),
    readRustCoreSdk() {
      const sdk = manifest.bindings?.rust_core;
      assert.equal(sdk?.schema, 'wasmc.lib-rust-core-sdk/v0', 'generated Std Rust Core SDK required');
      assert.equal(sdk.artifact_sha256, manifest.artifact.sha256);
      assert.equal(sdk.wit_sha256, manifest.wit.sha256);
      assert.equal(sdk.plan_sha256, manifest.typed_resource_plan.sha256);
      assert.equal(sdk.import_module, packagePlan.module);
      assert.equal(sdk.functions, plan.bindings.length);
      return { crate: sdk.crate, module: sdk.import_module, source: payload(sdk.source, false),
        cargo: payload(sdk.cargo_toml, false) };
    },
    instantiateCore() {
      const core = new WebAssembly.Instance(provider.module);
      assert.ok(nextStoreNonce <= 0x00ff_ffff, 'Std CoreLib Store nonce space exhausted');
      assert.equal(core.exports.provider_domain_init(127, nextStoreNonce++), 0);
      const bindings = new Map([[dependency.module, core.exports]]);
      const std = new WebAssembly.Instance(library.module, functionImports(library.module, bindings));
      assert.equal(std.exports.std_init(), 0);
      bindings.set(packagePlan.module, std.exports);
      return { core: core.exports, std: std.exports, bindings };
    },
  });
}

/**
 * Load ordinary WAsmC against an explicitly selected, verified Std install.
 * The install selects its CoreLib companion by digest.
 */
export async function openInstalledStd(options, compilerOptions) {
  const installed = await inspectInstalledStd(options);
  const compiler = await createCompiler(compilerOptions);
  return Object.freeze({
    instantiate(source) {
      const application = new WebAssembly.Module(compiler.compileLibApp(source, installed.planBytes));
      const { bindings } = installed.instantiateCore();
      const app = new WebAssembly.Instance(application, functionImports(application, bindings));
      const init = app.exports.__wasmc_managed_init;
      if (init !== undefined) assert.equal(init(), 0);
      return app;
    },
    dispose() {
      compiler.dispose();
    },
  });
}
