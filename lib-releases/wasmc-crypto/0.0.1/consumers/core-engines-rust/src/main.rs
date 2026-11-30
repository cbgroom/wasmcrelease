//! Executes the import-free wasmc-crypto 0.0.1 Core artifact on Wasmi 2.0.0 and
//! Wasmtime 49.0.2 (the versions pinned by sdk/wasmc-core-runtime), using the
//! canonical-ABI byte convention of crypto-core.mjs. Imports are inspected by
//! the public CoreRuntimeSdk first. usage: cargo run --release -- <bundle-dir>
use serde_json::{Value, json};
use sha2::{Digest, Sha256};
use std::time::Instant;

type R<T> = Result<T, Box<dyn std::error::Error>>;
const PREFIX: &str = "wasmc:crypto/primitives@0.0.1#";
const ERRORS: [&str; 8] = ["input-too-large", "invalid-length", "invalid-key", "invalid-nonce", "invalid-private-key", "invalid-public-key", "invalid-signature", "authentication-failed"];

trait Rt {
    fn call(&mut self, name: &str, args: &[i32]) -> R<Option<i32>>;
    fn has(&mut self, name: &str) -> bool;
    fn read(&mut self, p: usize, n: usize) -> Vec<u8>;
    fn write(&mut self, p: usize, b: &[u8]);
    fn memory_bytes(&mut self) -> usize;
}

struct Wasmi { store: wasmi::Store<()>, inst: wasmi::Instance, mem: wasmi::Memory }
impl Rt for Wasmi {
    fn call(&mut self, name: &str, args: &[i32]) -> R<Option<i32>> {
        let f = self.inst.get_func(&self.store, name).ok_or("missing export")?;
        let n = f.ty(&self.store).results().len();
        let a: Vec<wasmi::Val> = args.iter().map(|v| wasmi::Val::I32(*v)).collect();
        let mut out = vec![wasmi::Val::I32(0); n];
        f.call(&mut self.store, &a, &mut out)?;
        Ok(out.first().map(|v| v.i32().unwrap()))
    }
    fn has(&mut self, name: &str) -> bool { self.inst.get_func(&self.store, name).is_some() }
    fn read(&mut self, p: usize, n: usize) -> Vec<u8> { self.mem.data(&self.store)[p..p + n].to_vec() }
    fn write(&mut self, p: usize, b: &[u8]) { self.mem.data_mut(&mut self.store)[p..p + b.len()].copy_from_slice(b) }
    fn memory_bytes(&mut self) -> usize { self.mem.data(&self.store).len() }
}
struct Wasmtime { store: wasmtime::Store<()>, inst: wasmtime::Instance, mem: wasmtime::Memory }
impl Rt for Wasmtime {
    fn call(&mut self, name: &str, args: &[i32]) -> R<Option<i32>> {
        let f = self.inst.get_func(&mut self.store, name).ok_or("missing export")?;
        let n = f.ty(&self.store).results().len();
        let a: Vec<wasmtime::Val> = args.iter().map(|v| wasmtime::Val::I32(*v)).collect();
        let mut out = vec![wasmtime::Val::I32(0); n];
        f.call(&mut self.store, &a, &mut out)?;
        Ok(out.first().map(|v| v.unwrap_i32()))
    }
    fn has(&mut self, name: &str) -> bool { self.inst.get_func(&mut self.store, name).is_some() }
    fn read(&mut self, p: usize, n: usize) -> Vec<u8> { self.mem.data(&self.store)[p..p + n].to_vec() }
    fn write(&mut self, p: usize, b: &[u8]) { self.mem.data_mut(&mut self.store)[p..p + b.len()].copy_from_slice(b) }
    fn memory_bytes(&mut self) -> usize { self.mem.data(&self.store).len() }
}

enum A<'a> { B(&'a [u8]), U(u32) }
#[derive(Debug, PartialEq)]
enum O { Bytes(Vec<u8>), Bool(bool), Err(&'static str) }
fn bool_api(api: &str) -> bool { api == "hmac-sha256-verify" || api == "p256-ecdsa-verify" }
fn call(rt: &mut dyn Rt, api: &str, args: &[A]) -> R<O> {
    let mut flat = Vec::new();
    for a in args {
        match a {
            A::U(v) => flat.push(*v as i32),
            A::B(b) => {
                if b.is_empty() { flat.extend([0, 0]); continue; }
                let p = rt.call("cabi_realloc", &[0, 0, 1, b.len() as i32])?.unwrap() as u32 as usize;
                rt.write(p, b); flat.extend([p as i32, b.len() as i32]);
            }
        }
    }
    let name = format!("{PREFIX}{api}");
    let ret = rt.call(&name, &flat)?.unwrap() as u32 as usize;
    let head = rt.read(ret, 12);
    let out = match head[0] {
        1 => O::Err(ERRORS[head[if bool_api(api) { 1 } else { 4 }] as usize]),
        0 if bool_api(api) => O::Bool(head[1] == 1),
        0 => { let p = u32::from_le_bytes(head[4..8].try_into()?) as usize; let n = u32::from_le_bytes(head[8..12].try_into()?) as usize; O::Bytes(rt.read(p, n)) }
        _ => return Err("invalid discriminant".into()),
    };
    let post = format!("cabi_post_{name}");
    if rt.has(&post) { rt.call(&post, &[ret as i32])?; }
    Ok(out)
}
fn unhex(s: &str) -> Vec<u8> { (0..s.len()).step_by(2).map(|i| u8::from_str_radix(&s[i..i + 2], 16).unwrap()).collect() }
fn hex(b: &[u8]) -> String { b.iter().map(|x| format!("{x:02x}")).collect() }
fn bytes(o: O) -> Vec<u8> { match o { O::Bytes(b) => b, other => panic!("expected bytes, got {other:?}") } }

fn suite(rt: &mut dyn Rt, kat: &Value) -> R<(u32, f64, f64)> {
    let s = |v: &Value, k: &str| v[k].as_str().unwrap().to_string();
    let mut checks = 0;
    let f = &kat["fips180"];
    for (api, k) in [("sha256", "sha256"), ("sha384", "sha384"), ("sha512", "sha512")] {
        assert_eq!(hex(&bytes(call(rt, api, &[A::B(b"abc")])?)), s(f, k)); checks += 1;
    }
    for t in kat["rfc4231_hmac_sha256"].as_array().unwrap() {
        assert!(hex(&bytes(call(rt, "hmac-sha256", &[A::B(&unhex(&s(t, "key"))), A::B(&unhex(&s(t, "data")))])?)).starts_with(&s(t, "tag"))); checks += 1;
    }
    for t in kat["rfc5869_hkdf_sha256"].as_array().unwrap() {
        let l = t["length"].as_u64().unwrap() as u32;
        assert_eq!(hex(&bytes(call(rt, "hkdf-sha256", &[A::B(&unhex(&s(t, "salt"))), A::B(&unhex(&s(t, "ikm"))), A::B(&unhex(&s(t, "info"))), A::U(l)])?)), s(t, "okm")); checks += 1;
    }
    let e = &kat["rfc6979_p256_sha256"]; let d = unhex(&s(e, "private_key"));
    let pubk = unhex(&format!("04{}{}", s(e, "ux"), s(e, "uy")));
    assert_eq!(bytes(call(rt, "p256-public-key", &[A::B(&d)])?), pubk); checks += 1;
    for sig in e["signatures"].as_array().unwrap() {
        let m = s(sig, "message").into_bytes();
        let got = bytes(call(rt, "p256-ecdsa-sign", &[A::B(&d), A::B(&m)])?);
        assert_eq!(hex(&got), format!("{}{}", s(sig, "r"), s(sig, "s"))); checks += 1;
        assert_eq!(call(rt, "p256-ecdsa-verify", &[A::B(&pubk), A::B(&m), A::B(&got)])?, O::Bool(true)); checks += 1;
    }
    let w = &kat["rfc8291"]; let g = |k: &str| unhex(&s(w, k));
    let webpush = |rt: &mut dyn Rt| -> R<Vec<u8>> {
        let (asp, uap, auth, salt) = (g("as_private"), g("ua_public"), g("auth_secret"), g("salt"));
        let as_pub = bytes(call(rt, "p256-public-key", &[A::B(&asp)])?);
        let ecdh = bytes(call(rt, "p256-ecdh", &[A::B(&asp), A::B(&uap)])?);
        let prk_key = bytes(call(rt, "hkdf-sha256-extract", &[A::B(&auth), A::B(&ecdh)])?);
        let info = [b"WebPush: info\0".as_slice(), &uap, &as_pub].concat();
        let ikm = bytes(call(rt, "hkdf-sha256-expand", &[A::B(&prk_key), A::B(&info), A::U(32)])?);
        let prk = bytes(call(rt, "hkdf-sha256-extract", &[A::B(&salt), A::B(&ikm)])?);
        let cek = bytes(call(rt, "hkdf-sha256-expand", &[A::B(&prk), A::B(b"Content-Encoding: aes128gcm\0"), A::U(16)])?);
        let nonce = bytes(call(rt, "hkdf-sha256-expand", &[A::B(&prk), A::B(b"Content-Encoding: nonce\0"), A::U(12)])?);
        let ct = bytes(call(rt, "aes-gcm-encrypt", &[A::B(&cek), A::B(&nonce), A::B(&[]), A::B(&[g("plaintext"), vec![2]].concat())])?);
        Ok([salt.as_slice(), &[0, 0, 0x10, 0, 65], &as_pub, &ct].concat())
    };
    assert_eq!(hex(&webpush(rt)?), s(w, "body"), "RFC 8291 body"); checks += 1;
    let jwt = s(&kat["rfc8292"], "jwt"); let parts: Vec<&str> = jwt.split('.').collect();
    let input = format!("{}.{}", parts[0], parts[1]).into_bytes();
    let sig = { let mut v = Vec::new(); let (mut bits, mut n) = (0u32, 0); for c in parts[2].bytes() { let x = match c { b'A'..=b'Z' => c - b'A', b'a'..=b'z' => c - b'a' + 26, b'0'..=b'9' => c - b'0' + 52, b'-' => 62, _ => 63 } as u32; bits = (bits << 6) | x; n += 6; if n >= 8 { n -= 8; v.push((bits >> n) as u8); bits &= (1 << n) - 1; } } v };
    let vk = unhex(&s(&kat["rfc8292"], "public_key"));
    assert_eq!(call(rt, "p256-ecdsa-verify", &[A::B(&vk), A::B(&input), A::B(&sig)])?, O::Bool(true)); checks += 1;
    let mut off = pubk.clone(); off[64] ^= 1;
    assert_eq!(call(rt, "p256-ecdh", &[A::B(&d), A::B(&off)])?, O::Err("invalid-public-key")); checks += 1;
    assert_eq!(call(rt, "aes-gcm-decrypt", &[A::B(&g("cek")), A::B(&g("nonce")), A::B(&[1]), A::B(&g("ciphertext"))])?, O::Err("authentication-failed")); checks += 1;
    assert_eq!(call(rt, "sha256", &[A::B(&vec![0u8; (4 << 20) + 1])])?, O::Err("input-too-large")); checks += 1;
    assert_eq!(call(rt, "hkdf-sha256", &[A::B(&[]), A::B(&[]), A::B(&[]), A::U(u32::MAX)])?, O::Err("invalid-length")); checks += 1;
    for _ in 0..32 { webpush(rt)?; }
    let before = rt.memory_bytes();
    let t = Instant::now();
    for _ in 0..500 { assert_eq!(webpush(rt)?.len(), 144); }
    let webpush_us = t.elapsed().as_secs_f64() * 1e6 / 500.0;
    let t = Instant::now();
    for _ in 0..500 { assert_eq!(call(rt, "p256-ecdsa-verify", &[A::B(&vk), A::B(&input), A::B(&sig)])?, O::Bool(true)); }
    let verify_us = t.elapsed().as_secs_f64() * 1e6 / 500.0;
    assert_eq!(rt.memory_bytes(), before, "memory grew after warmup"); checks += 1;
    Ok((checks, webpush_us, verify_us))
}

fn main() -> R<()> {
    let dir = std::path::PathBuf::from(std::env::args().nth(1).expect("bundle dir"));
    let wasm = std::fs::read(dir.join("root/artifact.wasm"))?;
    let manifest: Value = serde_json::from_slice(&std::fs::read(dir.join("root/lib.json"))?)?;
    assert_eq!(hex(&Sha256::digest(&wasm)), manifest["artifact"]["sha256"].as_str().unwrap(), "artifact digest");
    let kat: Value = serde_json::from_slice(&std::fs::read(dir.join("tests/kat.json"))?)?;
    let sdk = wasmc_core_runtime::CoreRuntimeSdk::new(Default::default())?;
    let inspection = sdk.inspect_core(&wasm)?;
    let imports = format!("{:?}", inspection).matches("CoreModuleImport {").count();
    assert_eq!(imports, 0, "CoreRuntimeSdk inspection must report zero imports");
    let mut report = Vec::new();
    {
        let t = Instant::now();
        let engine = wasmi::Engine::default();
        let module = wasmi::Module::new(&engine, &wasm)?;
        let compile_ms = t.elapsed().as_secs_f64() * 1e3;
        let t = Instant::now();
        let mut store = wasmi::Store::new(&engine, ());
        let inst = wasmi::Linker::<()>::new(&engine).instantiate_and_start(&mut store, &module)?;
        let mem = inst.get_memory(&store, "memory").ok_or("memory")?;
        let inst_ms = t.elapsed().as_secs_f64() * 1e3;
        let mut rt = Wasmi { store, inst, mem };
        let (checks, wp, vf) = suite(&mut rt, &kat)?;
        report.push(json!({"engine": "wasmi 2.0.0", "checks": checks, "compile_ms": compile_ms, "instantiate_ms": inst_ms, "webpush_rfc8291_encrypt_us": wp, "es256_verify_us": vf}));
    }
    {
        let t = Instant::now();
        let engine = wasmtime::Engine::default();
        let module = wasmtime::Module::new(&engine, &wasm)?;
        let compile_ms = t.elapsed().as_secs_f64() * 1e3;
        let t = Instant::now();
        let mut store = wasmtime::Store::new(&engine, ());
        let inst = wasmtime::Instance::new(&mut store, &module, &[])?;
        let mem = inst.get_memory(&mut store, "memory").ok_or("memory")?;
        let inst_ms = t.elapsed().as_secs_f64() * 1e3;
        let mut rt = Wasmtime { store, inst, mem };
        let (checks, wp, vf) = suite(&mut rt, &kat)?;
        report.push(json!({"engine": "wasmtime 49.0.2 (cranelift)", "checks": checks, "compile_ms": compile_ms, "instantiate_ms": inst_ms, "webpush_rfc8291_encrypt_us": wp, "es256_verify_us": vf}));
    }
    println!("{}", json!({"schema": "wasmc-crypto.core-engines-consumer/v1", "artifact_sha256": manifest["artifact"]["sha256"],
        "core_runtime_sdk_inspection_imports": imports, "engines": report, "accepted": true}));
    Ok(())
}
