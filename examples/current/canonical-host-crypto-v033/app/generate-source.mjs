// Generate the ordinary WAsmC source that exercises every wasmc-crypto 0.0.2
// API through the canonical HTTP entry. Inputs and outputs are length-prefixed
// frames (4-byte big-endian length, bytes) carried in the request/response body.
import {writeFileSync} from 'node:fs';
const out=process.argv[2];
let n=0;const id=p=>p+(n++);
const lines=[];
const emit=s=>lines.push('  '+s);
const empty=()=>{const v=id('e');emit(`let ${v}:list<u8> = list.new();`);return v;};
const field=i=>{const e=empty(),v=id('f');emit(`let ${v}:list<u8> = primitives::frame_field_or(req.body,${i},${e});`);return v;};
const u32=i=>{const v=id('u');emit(`let ${v}:u32 = primitives::frame_u32_or(req.body,${i},0);`);return v;};
const bytes=(text)=>{const v=id('l');emit(`let mut ${v}:list<u8> = list.new();`);for(const b of Buffer.from(text,'latin1'))emit(`${v}.push(${b});`);return v;};
const raw=(arr)=>{const v=id('l');emit(`let mut ${v}:list<u8> = list.new();`);for(const b of arr)emit(`${v}.push(${b});`);return v;};
const call=(fn,...args)=>{const v=id('r');emit(`let ${v}:list<u8> = primitives::${fn}(${args.join(',')});`);return v;};
const callOr=(fn,...args)=>{const e=empty();return call(fn,...args,e);};
const checked=(v)=>{emit(`if (${v}.len() == 0) {return {status:422,body:${v}};}`);};
const route=(path,body)=>{emit(`if (req.path == "${path}") {`);body();emit('}');};
const ret=(v,status=200)=>emit(`return {status:${status},body:${v}};`);
const bool=(name,expr)=>{const r=id('b'),v=id('v'),c=id('c');
  emit(`let ${r}:result<bool,crypto_error> = primitives::${name}(${expr.join(',')});`);
  emit(`let ${v}:bool = match ${r} {ok(value)=>value,err=>false};`);
  emit(`let ${c}:u16 = match ${r} {ok=>200,err=>422};`);return [v,c];};
const flag=(v)=>{const o=id('o');emit(`let mut ${o}:list<u8> = list.new();`);emit(`if (${v}) {${o}.push(49);} else {${o}.push(48);}`);return o;};

// One-input digests.
for(const h of ['sha256','sha384','sha512'])route('/'+h,()=>{const r=callOr(h+'_or',field(0));checked(r);ret(r);});
route('/hmac',()=>{const r=callOr('hmac_sha256_or',field(0),field(1));checked(r);ret(r);});
route('/hmac_verify',()=>{const [v,c]=bool('hmac_sha256_verify',[field(0),field(1),field(2)]);ret(flag(v),c);});
route('/hkdf',()=>{const r=callOr('hkdf_sha256_or',field(0),field(1),field(2),u32(3));checked(r);ret(r);});
route('/hkdf_extract',()=>{const r=callOr('hkdf_sha256_extract_or',field(0),field(1));checked(r);ret(r);});
route('/hkdf_expand',()=>{const r=callOr('hkdf_sha256_expand_or',field(0),field(1),u32(2));checked(r);ret(r);});
route('/gcm_encrypt',()=>{const r=callOr('aes_gcm_encrypt_or',field(0),field(1),field(2),field(3));checked(r);ret(r);});
route('/gcm_decrypt',()=>{
  const [v,c]=bool('aes_gcm_authenticate',[field(0),field(1),field(2),field(3)]);
  emit(`if (${c} != 200) {let x:list<u8> = list.new();return {status:422,body:x};}`);
  emit(`if (!${v}) {let y:list<u8> = list.new();return {status:401,body:y};}`);
  const r=callOr('aes_gcm_decrypt_or',field(0),field(1),field(2),field(3));ret(r);});
route('/p256_public',()=>{const r=callOr('p256_public_key_or',field(0));checked(r);ret(r);});
route('/ecdh',()=>{const r=callOr('p256_ecdh_or',field(0),field(1));checked(r);ret(r);});
route('/sign',()=>{const r=callOr('p256_ecdsa_sign_or',field(0),field(1));checked(r);ret(r);});
route('/verify',()=>{const [v,c]=bool('p256_ecdsa_verify',[field(0),field(1),field(2)]);ret(flag(v),c);});
route('/to_der',()=>{const r=callOr('p256_signature_to_der_or',field(0));checked(r);ret(r);});
route('/from_der',()=>{const r=callOr('p256_signature_from_der_or',field(0));checked(r);ret(r);});
route('/bytes',()=>{
  const joined=call('bytes_concat',field(0),field(1));
  const joined2=call('bytes_concat',field(0),field(1));
  const part=callOr('bytes_slice_or',joined2,u32(2),u32(3));
  const same=id('q');emit(`let ${same}:bool = primitives::bytes_equal(${field(0)},${field(1)});`);
  const o0=empty();const o1=call('frame_append',o0,joined);const o2=call('frame_append',o1,part);const o3=call('frame_append',o2,flag(same));ret(o3);});
// RFC 8291 aes128gcm message body (record size 4096, one record).
route('/webpush',()=>{
  // Each owned value is consumed by one call, so derived values are recomputed
  // where RFC 8291 uses them twice (all derivations are deterministic).
  const asPublic=()=>callOr('p256_public_key_or',field(2));
  const prk=()=>{
    const shared=callOr('p256_ecdh_or',field(2),field(0));checked(shared);
    const prkKey=callOr('hkdf_sha256_extract_or',field(1),shared);checked(prkKey);
    const info=call('bytes_concat',call('bytes_concat',bytes('WebPush: info\0'),field(0)),asPublic());
    const ikm=callOr('hkdf_sha256_expand_or',prkKey,info,'32');checked(ikm);
    const out=callOr('hkdf_sha256_extract_or',field(3),ikm);checked(out);return out;};
  const cek=callOr('hkdf_sha256_expand_or',prk(),bytes('Content-Encoding: aes128gcm\0'),'16');checked(cek);
  const nonce=callOr('hkdf_sha256_expand_or',prk(),bytes('Content-Encoding: nonce\0'),'12');checked(nonce);
  const padded=call('bytes_concat',field(4),raw([2]));
  const sealed=callOr('aes_gcm_encrypt_or',cek,nonce,raw([]),padded);checked(sealed);
  const header=call('bytes_concat',call('bytes_concat',field(3),raw([0,0,16,0,65])),asPublic());
  ret(call('bytes_concat',header,sealed));});
// RFC 8292 VAPID: ES256 over the JWT signing input, returned with the public key and DER.
route('/vapid',()=>{
  const pub=callOr('p256_public_key_or',field(0));checked(pub);
  const sig=callOr('p256_ecdsa_sign_or',field(0),field(1));checked(sig);
  const der=callOr('p256_signature_to_der_or',callOr('p256_ecdsa_sign_or',field(0),field(1)));checked(der);
  const [v,c]=bool('p256_ecdsa_verify',[callOr('p256_public_key_or',field(0)),field(1),callOr('p256_ecdsa_sign_or',field(0),field(1))]);
  emit(`if (!${v}) {let z:list<u8> = list.new();return {status:500,body:z};}`);
  const o0=empty();const o1=call('frame_append',o0,pub);const o2=call('frame_append',o1,sig);const o3=call('frame_append',o2,der);ret(o3,c);});
emit('let missing:list<u8> = list.new();');
emit('return {status:404,body:missing};');
const source=`package ordinary:crypto_app;
interface api {
 enum crypto_error {input_too_large,invalid_length,invalid_key,invalid_nonce,invalid_private_key,invalid_public_key,invalid_signature,authentication_failed}
 record query_pair {name:string,value:string}
 record header {name:string,value:list<u8>}
 record request {method:string,path:string,parameters:list<query_pair>,query:list<query_pair>,headers:list<header>,body:list<u8>}
 record response {status:u16,body:list<u8>}
 run:func(req:request)->response {
${lines.join('\n')}
 }
} world app {export api;}
`;
writeFileSync(out,source);
console.log(JSON.stringify({bytes:source.length,lines:lines.length}));
