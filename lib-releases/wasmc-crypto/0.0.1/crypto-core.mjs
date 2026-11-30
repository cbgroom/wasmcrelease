// Dependency-free JavaScript host binding for the import-free wasmc-crypto
// 0.0.1 Core artifact. It implements only the canonical-ABI shapes used by
// lib.wit: list<u8>/u32 parameters and result<list<u8>|bool, crypto-error>.
// Works unchanged on Node, Deno and Bun. It grants the Guest no authority.
export const ERRORS = Object.freeze(['input-too-large', 'invalid-length', 'invalid-key', 'invalid-nonce',
  'invalid-private-key', 'invalid-public-key', 'invalid-signature', 'authentication-failed']);
const PREFIX = 'wasmc:crypto/primitives@0.0.1#';
const B = 'bytes', U = 'u32';
export const SIGNATURES = Object.freeze({
  'sha256': [[B], 'bytes'], 'sha384': [[B], 'bytes'], 'sha512': [[B], 'bytes'],
  'hmac-sha256': [[B, B], 'bytes'], 'hmac-sha256-verify': [[B, B, B], 'bool'],
  'hkdf-sha256': [[B, B, B, U], 'bytes'], 'hkdf-sha256-extract': [[B, B], 'bytes'],
  'hkdf-sha256-expand': [[B, B, U], 'bytes'],
  'aes-gcm-encrypt': [[B, B, B, B], 'bytes'], 'aes-gcm-decrypt': [[B, B, B, B], 'bytes'],
  'p256-public-key': [[B], 'bytes'], 'p256-ecdh': [[B, B], 'bytes'],
  'p256-ecdsa-sign': [[B, B], 'bytes'], 'p256-ecdsa-verify': [[B, B, B], 'bool'],
  'p256-signature-to-der': [[B], 'bytes'], 'p256-signature-from-der': [[B], 'bytes'],
});

export function inspect(module) {
  const imports = WebAssembly.Module.imports(module);
  const exports = WebAssembly.Module.exports(module).map(e => e.name);
  return { imports, exports };
}

export class CryptoCore {
  constructor(module) {
    const { imports, exports } = inspect(module);
    if (imports.length !== 0) throw new Error('wasmc-crypto must be import-free; found ' + JSON.stringify(imports));
    for (const name of Object.keys(SIGNATURES)) if (!exports.includes(PREFIX + name)) throw new Error('missing export ' + name);
    this.instance = new WebAssembly.Instance(module, {});
    this.x = this.instance.exports;
  }
  static async fromBytes(bytes) { return new CryptoCore(await WebAssembly.compile(bytes)); }
  memoryBytes() { return this.x.memory.buffer.byteLength; }
  #put(bytes) {
    const data = bytes instanceof Uint8Array ? bytes : Uint8Array.from(bytes);
    if (data.length === 0) return [0, 0];
    const p = this.x.cabi_realloc(0, 0, 1, data.length) >>> 0;
    new Uint8Array(this.x.memory.buffer, p, data.length).set(data);
    return [p, data.length];
  }
  call(name, ...args) {
    const sig = SIGNATURES[name];
    if (!sig) throw new Error('unknown API ' + name);
    const [params, ok] = sig;
    if (args.length !== params.length) throw new Error(name + ': expected ' + params.length + ' arguments');
    const flat = [];
    params.forEach((kind, i) => {
      if (kind === U) { const v = args[i]; if (!Number.isInteger(v) || v < 0 || v > 0xffffffff) throw new RangeError('u32'); flat.push(v | 0); }
      else flat.push(...this.#put(args[i]));
    });
    const ret = this.x[PREFIX + name](...flat) >>> 0;
    try {
      const view = new DataView(this.x.memory.buffer);
      const tag = view.getUint8(ret);
      if (tag === 1) {
        const code = view.getUint8(ret + (ok === 'bool' ? 1 : 4));
        if (code >= ERRORS.length) throw new Error('invalid error discriminant');
        return { err: ERRORS[code] };
      }
      if (tag !== 0) throw new Error('invalid result discriminant');
      if (ok === 'bool') {
        const b = view.getUint8(ret + 1);
        if (b > 1) throw new Error('invalid bool');
        return { ok: b === 1 };
      }
      const p = view.getUint32(ret + 4, true), n = view.getUint32(ret + 8, true);
      if (p + n > this.x.memory.buffer.byteLength) throw new Error('result out of bounds');
      return { ok: new Uint8Array(this.x.memory.buffer, p, n).slice() };
    } finally {
      // Only results owning heap memory (list<u8>) export a post-return hook.
      const post = this.x['cabi_post_' + PREFIX + name];
      if (post) post(ret);
    }
  }
}
