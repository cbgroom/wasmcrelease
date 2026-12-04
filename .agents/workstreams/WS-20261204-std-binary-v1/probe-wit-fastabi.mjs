import assert from 'node:assert/strict';
import { readFileSync as file } from 'node:fs';
import { createHash } from 'node:crypto';
import { join } from 'node:path';
import { compileLib } from '../../../current/index.mjs';

// The selected-operation FastABI is a probe, not the complete Std package plan.
const [candidateRoot, installedStd] = process.argv.slice(2);
assert.ok(candidateRoot && installedStd, 'usage: node probe-wit-fastabi.mjs STD_1_6_0_ROOT INSTALLED_STD_1_5_2_ROOT');
const compiler = file(new URL('../../../current/wasmc_compiler.wasm', import.meta.url));
const wit = file(join(candidateRoot, 'lib.wit'));
const artifact = file(join(candidateRoot, 'artifact.wasm'));
const coreLib = file(new URL('../../../current/lib_core.wasm', import.meta.url));
const digest = value => createHash('sha256').update(value).digest();
const sha = value => digest(value).toString('hex');
const exact = new WebAssembly.Module(compiler);
assert.equal(sha(compiler), '644185647d0a1c5c1ce823e9534f10dcf6fe2733498292f004fbdf4b7c448d20');
assert.equal(sha(coreLib), '8231aba425ef1bb0aa07a760ff4c77917e247382ef73a41408db6b6b1cb40b1e');
assert.equal(sha(file(join(candidateRoot, 'lib.json'))), '53be42e76341a4e9e01ac2c1c53019eaa4f94ab5ca2980a01a0276565cf62216');
assert.equal(sha(wit), '6f579aff6cdfa0bfa1cba849a37eeb46c30c6f9774db1f9ebba527dfb85a4191');
assert.equal(sha(artifact), '3035c89f70628fe684f71bde0920443eac3f537694e77563b67fa78c6d5120c6');
const moduleName = 'wasmc:std/bytes-probe';
const execution = Buffer.from('Std 1.6.0 neutral WIT FastABI projection probe ABI');
const provider = Buffer.from('Std 1.6.0 neutral WIT FastABI projection probe provider');
const bindingCore = (fn, params, results) => ({module: moduleName, function: fn, params, results, host_authorities: []});
const operation = (id, name, args, result, params, results, receiver = 'none') =>
  ({id, wit_operation: 'bytes.' + name, receiver, argument_adapters: args,
    result_adapter: result, core: bindingCore(name, params, results)});
const newBuffer = operation(1, 'new', [], 'infallible-own-resource-i32', [], ['i32']);
const dropBuffer = operation(2, 'byte-buffer.drop', [], 'cleanup-i32-status', ['i32'], ['i32'], 'cleanup');
const length = operation(3, 'len', ['borrow-resource'], 'infallible-u32-i32', ['i32'], ['i32']);
const fromList = operation(4, 'from-list', ['byte-window'], 'infallible-own-resource-i32', ['i32', 'i32'], ['i32']);
const readRange = operation(5, 'read-range', ['borrow-resource', 'identity', 'byte-result-window'],
  'checked-byte-window-i32-error-handle', ['i32','i32','i32','i32'], ['i32','i32']);
const extend = operation(6, 'extend-from-list', ['borrow-resource', 'byte-window'],
  'checked-unit-i32-error-handle', ['i32','i32','i32'], ['i32','i32']);
const readU64 = operation(7, 'read-u64', ['borrow-resource', 'identity', 'identity'],
  'checked-i64-i32-error-handle', ['i32','i32','i32'], ['i64','i32']);
const readU32 = operation(8, 'read-u32', ['borrow-resource', 'identity', 'identity'],
  'checked-u32-i32-status', ['i32','i32','i32'], ['i32']);
const errorTransport = {
  maximum_message_bytes: 256,
  case: bindingCore('error-case', ['i32'], ['i32']),
  message_len: bindingCore('error-message-len', ['i32'], ['i32']),
  message_read: bindingCore('error-message-read', ['i32','i32','i32'], ['i32']),
  drop: bindingCore('error-drop', ['i32'], ['i32'])
};
function compile(source, operations, options = {}, selectedWit = wit) {
  const { exports: api } = new WebAssembly.Instance(exact, {});
  const binding = Buffer.from(JSON.stringify({
    schema: 'wasmc.wit-fastabi-execution-binding.v7',
    wit_sha256: sha(selectedWit), execution_abi_sha256: sha(execution), provider_contract_sha256: sha(provider),
    world: 'standard-lib',
    guest_memory: {export: 'memory', maximum_static_utf8_bytes: 2 * 1024 * 1024},
    resources: [{id: 1, wit_resource: 'bytes.byte-buffer', representation: 'opaque-i32', reference_lane: 'i32'}],
    operations, ...options
  }));
  const blobs = [selectedWit, execution, provider, binding];
  const write = (p, value) => new Uint8Array(api.memory.buffer, p, value.length).set(value);
  [...blobs, Buffer.concat(blobs.map(digest))].forEach((value, i) => write(api.wasmc_wit_fastabi_artifact_alloc(i, value.length), value));
  const body = Buffer.from(source);
  const pointer = api.wasmc_alloc(body.length);
  write(pointer, body);
  const status = api.wasmc_compile_wit_fastabi(pointer, body.length);
  if (status !== 0) throw new Error(Buffer.from(api.memory.buffer, api.wasmc_error_ptr(), api.wasmc_error_len()).toString());
  return Buffer.from(new Uint8Array(api.memory.buffer, api.wasmc_output_ptr(), api.wasmc_output_len()));
}
const app = body => 'package local:std_binary_probe; interface app {' + body + '} world app { export app; }';
const legacy = app('run:func()->u32 { let data:own<byte_buffer> = bytes::new(); let length: u32 = bytes::len(data); return length; }');
await assert.rejects(compileLib(legacy), error => {
  assert.match(error.message, /unknown type .byte_buffer./);
  console.log(JSON.stringify({name: 'no_plan_default', accepted: false, error: error.message}));
  return true;
});
function runProbe(name, expected, probe) {
  if (expected === true) {
    console.log(JSON.stringify({name, accepted: true, ...probe()}));
    return;
  }
  assert.throws(probe, error => {
    assert.match(error.message, expected);
    console.log(JSON.stringify({name, accepted: false, error: error.message}));
    return true;
  });
}
const installedPlan = file(join(installedStd, 'typed-resource-plan.json'));
const installedCore = file(join(installedStd, 'artifact.wasm'));
assert.equal(sha(installedPlan), 'bc8b6e77cb7da320bd761d97a6a7ed624067bcbc3801031c43b650ea2b63a1bc');
assert.equal(sha(installedCore), 'f9eb082ac6bfeb0434453aef185341d5d809d0465f32ee6a7cefe89ae8457f69');
const providerModule = 'wasmc:lib/wasmc.lib_managed_object_heap@4.9.0';
const stdModule = 'wasmc:lib/wasmc.std@1.5.2';
const providerInstance = new WebAssembly.Instance(new WebAssembly.Module(coreLib), {});
assert.equal(providerInstance.exports.provider_domain_init(127, 7), 0);
const installedLib = new WebAssembly.Instance(new WebAssembly.Module(installedCore), {
  [providerModule]: providerInstance.exports
});
assert.equal(installedLib.exports.std_init(), 0);
const installedApp = await compileLib(
  app('run:func()->u32 { let data:own<byte_buffer> = bytes::new(); bytes::push(data, 1); return bytes::len(data); }'),
  {plan: installedPlan, libWasmBytes: installedCore}
);
const legacyInstance = new WebAssembly.Instance(new WebAssembly.Module(installedApp.appWasm), {
  [stdModule]: installedLib.exports
});
legacyInstance.exports.__wasmc_managed_init?.();
assert.equal(legacyInstance.exports.run(), 1);
console.log(JSON.stringify({name: 'installed_std_152_control', accepted: true,
  core_sha256: sha(installedCore), corelib_sha256: sha(coreLib), app_sha256: sha(installedApp.appWasm)}));

runProbe('existing_freestanding_resource', true, () => {
  const bytes = compile(legacy, [newBuffer, dropBuffer, length]);
  assert(WebAssembly.validate(bytes));
  return {imports: WebAssembly.Module.imports(new WebAssembly.Module(bytes))};
});
runProbe('batch_from_list_using_actual_std_core', true, () => {
  const source = app('run:func(input:list<u8>)->u32 { let data:own<byte_buffer> = bytes::from_list(input); let length: u32 = bytes::len(data); return length; }');
  const appBytes = compile(source, [fromList, dropBuffer, length]);
  const appModule = new WebAssembly.Module(appBytes);
  const candidate = new WebAssembly.Module(artifact);
  const bytesPrefix = 'wasmc:std/bytes@1.6.0#';
  const live = new Set();
  const cabi = {};
  for (const { module, name } of WebAssembly.Module.imports(candidate)) {
    cabi[module] ??= {};
    cabi[module][name] = name === '[resource-new]byte-buffer' ? rep => {
      assert(!live.has(rep));
      live.add(rep);
      return rep;
    } : () => { throw Error('unexpected resource intrinsic ' + name); };
  }
  const { exports: std } = new WebAssembly.Instance(candidate, cabi);
  const bindings = {
    'from-list'(ptr, size) {
      const guest = new Uint8Array(caller.exports.memory.buffer, ptr >>> 0, size >>> 0);
      const dest = std.cabi_realloc(0, 0, 1, guest.length);
      new Uint8Array(std.memory.buffer, dest, guest.length).set(guest);
      return std[bytesPrefix + 'from-list'](dest, guest.length);
    },
    len: std[bytesPrefix + 'len'],
    'byte-buffer.drop'(rep) {
      assert(live.delete(rep));
      std[bytesPrefix + '[dtor]byte-buffer'](rep);
      return 0;
    },
  };
  const caller = new WebAssembly.Instance(appModule, {[moduleName]: bindings});
  const memory = caller.exports.memory;
  const sizes = [3, 1048576, 2097152];
  for (const size of sizes) {
    new Uint8Array(memory.buffer, 0, size).fill(0xa6);
    assert.equal(caller.exports.run(0, size), size);
    assert.equal(live.size, 0);
  }
  assert.throws(() => caller.exports.run(0, 2097153), WebAssembly.RuntimeError);
  assert.throws(() => memory.grow(1), RangeError);
  assert.equal(live.size, 0);
  assert.equal(caller.exports.run(0, 3), 3);
  assert.equal(live.size, 0);
  return {app_sha256: sha(appBytes), core_sha256: sha(artifact), input_bytes: sizes,
    next_size_rejected_by_existing_window: 2097153, retry_passed: true, released: true};
});
const dummy = app('run:func()->u32 { return 0; }');
for (const [name, op] of [['read_range', readRange], ['extend', extend]]) {
  runProbe(name + '_enum_no_owned_transport', /owned error adapters require exactly/, () => compile(dummy, [newBuffer,dropBuffer,op]));
  runProbe(name + '_enum_with_owned_transport', /payload-bearing WIT errors require exactly/, () => compile(dummy, [newBuffer,dropBuffer,op], {error_transport: errorTransport}));
}
runProbe('read_u64_checked_i64', /owned error adapters require exactly/, () => compile(dummy, [newBuffer,dropBuffer,readU64]));
const payloadWit = Buffer.from(wit.toString().replace('enum byte-error { bounds, allocation }', 'variant byte-error { bounds(string), allocation(string) }'));
runProbe('read_u64_even_with_admitted_payload_errors', /result adapter does not match public result/, () =>
  compile(dummy, [newBuffer,dropBuffer,readU64], {error_transport: errorTransport}, payloadWit));
const readS64 = operation(9, 'read-s64', ['borrow-resource', 'identity', 'identity'],
  'checked-i64-i32-error-handle', ['i32','i32','i32'], ['i64','i32']);
runProbe('read_s64_with_altered_wit_control', true, () => {
  const wasm = compile(dummy, [newBuffer,dropBuffer,readS64], {error_transport: errorTransport}, payloadWit);
  assert(WebAssembly.validate(wasm));
});
runProbe('read_u32_i32_status', true, () => {
  const source = app('enum byte_order { little_endian, big_endian } enum byte_error { bounds, allocation } ' +
    'run:func(order:byte_order)->result<u32,byte_error> { let data:own<byte_buffer> = bytes::new(); let n:u32 = bytes::read_u32(data,0,order)?; return ok(n); }');
  const bytes = compile(source, [newBuffer,dropBuffer,readU32]);
  assert(WebAssembly.validate(bytes));
  return {imports: WebAssembly.Module.imports(new WebAssembly.Module(bytes))};
});
