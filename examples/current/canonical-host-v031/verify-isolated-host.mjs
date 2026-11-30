import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const [wasm, descriptor] = process.argv.slice(2);
const module = new WebAssembly.Module(readFileSync(wasm));
const {native_host_projection:[transaction]} = JSON.parse(readFileSync(descriptor));
const utf8 = new TextDecoder('utf-8', {fatal:true});
const state = { rows:new Map(), revision:0, commits:0, transactions:0, drops:0 };
let app, body, response, error;
const memory = () => new Uint8Array(app.exports.memory.buffer);
const write = (address, bytes) => memory().set(bytes,address);
const fields = {method:Buffer.from('POST'), path:Buffer.from('/ordinary'),
  parameters:null, query:null, headers:null, body:null};
const field = (name, address) => {
  if (name === 'body') return body;
  if (fields[name]) return fields[name];
  const bytes = Buffer.alloc(8);
  bytes.writeUInt32LE(address + 8);
  return bytes;
};
const http = {};
for (const name of Object.keys(fields)) {
  http['request-' + name + '-len'] = () => field(name, 0).length;
  http['request-' + name + '-read'] = (offset, address, capacity) => {
    const bytes = field(name, address);
    assert.equal(offset,0);
    assert.equal(capacity,bytes.length);
    write(address, bytes);
    return bytes.length;
  };
}
http['response-canonical-write'] = (status, address, size) => {
  response = {status, body:utf8.decode(memory().slice(address, address + size))};
  return 0;
};
const table = {
  'wit-table-transact'(base, size) {
    state.transactions++;
    const bytes = memory();
    const bounded = (address, length) => {
      assert(address >= base && address + length <= base + size && base + size <= bytes.length);
      return bytes.subarray(address, address + length);
    };
    const word = address => new DataView(bounded(address,4).buffer,address,4).getUint32(0,true);
    const decode = (shape, address) => {
      const data = bounded(address,shape.size);
      switch (shape.kind) {
        case 'unit': return null;
        case 'record': return Object.fromEntries(shape.fields.map(field =>
          [field.name,decode(field.value,address + field.offset)]));
        case 'string': return utf8.decode(bounded(word(address),word(address + 4)));
        case 'list': {
          const start = word(address), count = word(address + 4);
          bounded(start,count * shape.element.size);
          return Array.from({length:count},(_, index) => decode(shape.element,start + index * shape.element.size));
        }
        case 'option':
        case 'variant': {
          const tag = data[0];
          assert.equal(shape.tag_size,1);
          const value = decode(shape.cases[tag],address + shape.payload_offset);
          return shape.kind === 'option' ? value : {tag,value};
        }
        default: throw Error('Unexpected public fixture value shape ' + shape.kind);
      }
    };
    const value = decode(transaction.argument_shape,base);
    assert.equal(value['table-path'],'tables/ordinary-json');
    assert.equal(value['operations'].length,2);
    const candidate = new Map(state.rows);
    const reject = ordinal => { error={ordinal, message:Buffer.from('fixture rejected')}; return [0,1]; };
    if (value['expected-revision'] !== 'rev-' + state.revision) return reject(2);
    for (const operation of value.operations) {
      assert.equal(operation.tag,0);
      assert.match(operation.value['operation-id'],/^[0-9a-f-]{36}$/);
      const {key, 'row-json':row} = operation.value;
      if (!key || candidate.has(key)) return reject(3);
      assert.deepEqual(JSON.parse(row), JSON.parse(body));
      candidate.set(key, JSON.parse(row));
    }
    state.rows = candidate;
    state.commits++;
    state.revision++;
    return [0,0];
  },
};
const errors = {
  'error-case': handle => (assert.equal(handle,1),error.ordinal),
  'error-message-len': handle => (assert.equal(handle,1),error.message.length),
  'error-message-read': (handle,address,length) => {
    assert.equal(handle,1);
    assert.equal(length,error.message.length);
    write(address,error.message);
    return 0;
  },
  'error-drop': handle => {
    assert.equal(handle,1);
    assert(error);
    error = undefined;
    state.drops++;
    return 0;
  },
};
const imports = {'mcpgit:http/v1':http, 'mcpgit:lib/v1':table, 'mcpgit:lib-error/v1':errors};
assert.throws(() => new WebAssembly.Instance(module, {...imports, 'mcpgit:lib/v1':{}}), WebAssembly.LinkError);
app = new WebAssembly.Instance(module,imports);
let requestId = 0;
const outcomes = [];
function call(allow,value,key,second_key,revision,status,names) {
  const id = String(++requestId).padStart(12,'0');
  body = Buffer.from(JSON.stringify({allow,value,key,second_key,revision,txid:'00000000-0000-4000-8000-' + id,
    operation_id:'10000000-0000-4000-8000-' + id, second_operation_id:'20000000-0000-4000-8000-' + id}));
  response = undefined;
  assert.equal(app.exports.handle(),0);
  assert.equal(response.status,status);
  if (status === 200) assert.deepEqual(JSON.parse(response.body),value);
  assert.deepEqual([...state.rows.keys()].sort(),[...names].sort());
  assert.equal(error,undefined);
  for (const counter of ['__wasmc_app_input_pending','__wasmc_host_window_pending','__wasmc_value_pending_allocations']) {
    assert.equal(app.exports[counter](),0,counter);
  }
  outcomes.push(status);
}
call(true,{unicode:'雪',count:1},'alpha','beta','rev-0',200,['alpha','beta']);
call(false,2,'unused','unused-2','rev-1',403,['alpha','beta']);
call(true,3,'stale','stale-2','rev-0',409,['alpha','beta']);
call(true,4,'rolled-back','beta','rev-1',409,['alpha','beta']);
call(true,[5,6],'gamma','delta','rev-1',200,['alpha','beta','gamma','delta']);
assert.equal(state.commits,2);
assert.equal(state.transactions,4);
assert.equal(state.drops,2);
console.log(JSON.stringify({accepted:true,isolated_host:true,outcomes,rows:state.rows.size,
  commits:state.commits,transactions:state.transactions,error_drops:state.drops,
  second_row_conflict_left_first_row_unwritten:!state.rows.has('rolled-back'), explicit_write_import_required:true}));
