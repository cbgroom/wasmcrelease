//! Executes the merged ordinary-source crypto App (v0.0.33 fixture) on
//! Wasmtime 49.0.2 and Wasmi 2.0.0 through its 13 mcpgit:http/v1 imports,
//! mirroring scripts/test-canonical-host-crypto-v033.mjs request framing.
//! usage: app-engines <app.wasm> <kat.json> <rounds>
use serde_json::{Value, json};
use sha2::{Digest, Sha256};
use std::sync::{Arc, Mutex};

type R<T> = Result<T, Box<dyn std::error::Error>>;

#[derive(Default)]
struct Req { path: Vec<u8>, body: Vec<u8>, resp: Option<(i32, Vec<u8>)>, calls: u32 }
type Shared = Arc<Mutex<Req>>;

fn data(req: &Req, name: &str, address: u32) -> Vec<u8> {
    match name {
        "body" => req.body.clone(),
        "path" => req.path.clone(),
        "method" => b"POST".to_vec(),
        _ => { let mut b = vec![0u8; 8]; b[..4].copy_from_slice(&(address + 8).to_le_bytes()); b }
    }
}

// Host behavior shared by both engines: (import name, args, memory) -> result.
fn host(req: &Shared, import: &str, args: &[i32], mem: &mut [u8]) -> i32 {
    let mut r = req.lock().unwrap();
    r.calls += 1;
    if import == "response-canonical-write" {
        let (status, addr, size) = (args[0], args[1] as usize, args[2] as usize);
        r.resp = Some((status, mem[addr..addr + size].to_vec()));
        return 0;
    }
    let rest = import.strip_prefix("request-").expect("request import");
    if let Some(name) = rest.strip_suffix("-len") { return data(&r, name, 0).len() as i32; }
    let name = rest.strip_suffix("-read").expect("read import");
    let (offset, addr, cap) = (args[0], args[1] as u32, args[2] as usize);
    let b = data(&r, name, addr);
    assert_eq!(offset, 0); assert_eq!(cap, b.len());
    mem[addr as usize..addr as usize + b.len()].copy_from_slice(&b);
    b.len() as i32
}

trait Engine { fn handle(&mut self) -> R<i32>; fn counter(&mut self, name: &str) -> R<i32>; fn name(&self) -> &'static str; }

struct Wt { store: wasmtime::Store<()>, inst: wasmtime::Instance }
impl Engine for Wt {
    fn handle(&mut self) -> R<i32> { Ok(self.inst.get_typed_func::<(), i32>(&mut self.store, "handle")?.call(&mut self.store, ())?) }
    fn counter(&mut self, n: &str) -> R<i32> { Ok(self.inst.get_typed_func::<(), i32>(&mut self.store, n)?.call(&mut self.store, ())?) }
    fn name(&self) -> &'static str { "wasmtime 49.0.2" }
}
fn wasmtime_engine(bytes: &[u8], req: Shared) -> R<Wt> {
    let mut cfg = wasmtime::Config::new();
    cfg.wasm_multi_memory(true);
    let engine = wasmtime::Engine::new(&cfg)?;
    let module = wasmtime::Module::new(&engine, bytes)?;
    let mut store = wasmtime::Store::new(&engine, ());
    let mut linker = wasmtime::Linker::new(&engine);
    let mut n = 0;
    for imp in module.imports() {
        assert_eq!(imp.module(), "mcpgit:http/v1");
        let ty = imp.ty().func().ok_or("function import")?.clone();
        let name = imp.name().to_string();
        let req = req.clone();
        linker.func_new("mcpgit:http/v1", &name.clone(), ty, move |mut caller, params, results| {
            let args: Vec<i32> = params.iter().map(|v| v.unwrap_i32()).collect();
            let mem = caller.get_export("memory").and_then(|e| e.into_memory()).expect("memory export");
            let v = host(&req, &name, &args, mem.data_mut(&mut caller));
            if let Some(r) = results.first_mut() { *r = wasmtime::Val::I32(v); }
            Ok(())
        })?;
        n += 1;
    }
    assert_eq!(n, 13);
    let inst = linker.instantiate(&mut store, &module)?;
    Ok(Wt { store, inst })
}

struct Wi { store: wasmi::Store<()>, inst: wasmi::Instance }
impl Engine for Wi {
    fn handle(&mut self) -> R<i32> { Ok(self.inst.get_typed_func::<(), i32>(&self.store, "handle")?.call(&mut self.store, ())?) }
    fn counter(&mut self, n: &str) -> R<i32> { Ok(self.inst.get_typed_func::<(), i32>(&self.store, n)?.call(&mut self.store, ())?) }
    fn name(&self) -> &'static str { "wasmi 2.0.0" }
}
fn wasmi_engine(bytes: &[u8], req: Shared) -> R<Wi> {
    let mut cfg = wasmi::Config::default();
    cfg.wasm_multi_memory(true);
    let engine = wasmi::Engine::new(&cfg);
    let module = wasmi::Module::new(&engine, bytes)?;
    let mut store = wasmi::Store::new(&engine, ());
    let mut linker = <wasmi::Linker<()>>::new(&engine);
    let mut n = 0;
    for imp in module.imports() {
        assert_eq!(imp.module(), "mcpgit:http/v1");
        let ty = imp.ty().func().ok_or("function import")?.clone();
        let name = imp.name().to_string();
        let req = req.clone();
        linker.func_new("mcpgit:http/v1", &name.clone(), ty, move |mut caller: wasmi::Caller<'_, ()>, params: &[wasmi::Val], results: &mut [wasmi::Val]| {
            let args: Vec<i32> = params.iter().map(|v| v.i32().unwrap()).collect();
            let mem = caller.get_export("memory").and_then(|e| e.into_memory()).expect("memory export");
            let v = host(&req, &name, &args, mem.data_mut(&mut caller));
            if let Some(r) = results.first_mut() { *r = wasmi::Val::I32(v); }
            Ok(())
        })?;
        n += 1;
    }
    assert_eq!(n, 13);
    let inst = linker.instantiate_and_start(&mut store, &module)?;
    Ok(Wi { store, inst })
}

enum F<'a> { B(Vec<u8>), S(&'a str), U(u32) }
fn frame(fields: &[F]) -> Vec<u8> {
    let mut out = Vec::new();
    for f in fields {
        let b = match f { F::B(b) => b.clone(), F::S(s) => s.as_bytes().to_vec(), F::U(u) => u.to_be_bytes().to_vec() };
        out.extend((b.len() as u32).to_be_bytes()); out.extend(b);
    }
    out
}
fn hex(s: &str) -> Vec<u8> { (0..s.len()).step_by(2).map(|i| u8::from_str_radix(&s[i..i + 2], 16).unwrap()).collect() }
fn tohex(b: &[u8]) -> String { b.iter().map(|x| format!("{x:02x}")).collect() }

struct Run<'a> { e: &'a mut dyn Engine, req: Shared, requests: u32 }
impl Run<'_> {
    fn call(&mut self, path: &str, fields: &[F]) -> R<(i32, Vec<u8>)> {
        let before = { let mut r = self.req.lock().unwrap(); r.path = path.as_bytes().to_vec(); r.body = frame(fields); r.resp = None; r.calls };
        assert_eq!(self.e.handle()?, 0, "{path}");
        let (resp, calls) = { let r = self.req.lock().unwrap(); (r.resp.clone(), r.calls - before) };
        assert_eq!(calls, 13, "{path}");
        for c in ["__wasmc_app_input_pending", "__wasmc_value_pending_allocations"] { assert_eq!(self.e.counter(c)?, 0, "{c}"); }
        self.requests += 1;
        Ok(resp.ok_or("no response")?)
    }
    fn ok(&mut self, path: &str, want: &str, fields: &[F]) -> R<()> {
        let (s, b) = self.call(path, fields)?; assert_eq!(s, 200, "{path}"); assert_eq!(tohex(&b), want, "{path}"); Ok(())
    }
    fn status(&mut self, path: &str, code: i32, fields: &[F]) -> R<()> { let (s, _) = self.call(path, fields)?; assert_eq!(s, code, "{path}"); Ok(()) }
}

fn round(run: &mut Run, k: &Value) -> R<()> {
    let s = |v: &Value| v.as_str().unwrap().to_string();
    let f = &k["fips180"];
    for h in ["sha256", "sha384", "sha512"] { run.ok(&format!("/{h}"), &s(&f[h]), &[F::B(hex(&s(&f["message_hex"])))])?; }
    for v in k["rfc4231_hmac_sha256"].as_array().unwrap() {
        if v.get("truncated_bits").is_some_and(|t| !t.is_null()) { continue; }
        run.ok("/hmac", &s(&v["tag"]), &[F::B(hex(&s(&v["key"]))), F::B(hex(&s(&v["data"])))])?;
        let (_, one) = run.call("/hmac_verify", &[F::B(hex(&s(&v["key"]))), F::B(hex(&s(&v["data"]))), F::B(hex(&s(&v["tag"])))])?; assert_eq!(one, b"1");
    }
    for v in k["rfc5869_hkdf_sha256"].as_array().unwrap() {
        run.ok("/hkdf", &s(&v["okm"]), &[F::B(hex(&s(&v["salt"]))), F::B(hex(&s(&v["ikm"]))), F::B(hex(&s(&v["info"]))), F::U(v["length"].as_u64().unwrap() as u32)])?;
    }
    let w = &k["rfc8291"];
    let b = |n: &str| F::B(hex(&s(&w[n])));
    run.ok("/p256_public", &s(&w["as_public"]), &[b("as_private")])?;
    run.ok("/ecdh", &s(&w["ecdh_secret"]), &[b("as_private"), b("ua_public")])?;
    run.ok("/gcm_encrypt", &s(&w["ciphertext"]), &[b("cek"), b("nonce"), F::B(vec![]), b("padded_plaintext")])?;
    run.ok("/gcm_decrypt", &s(&w["padded_plaintext"]), &[b("cek"), b("nonce"), F::B(vec![]), b("ciphertext")])?;
    let mut t = hex(&s(&w["ciphertext"])); t[3] ^= 0x80;
    run.status("/gcm_decrypt", 401, &[b("cek"), b("nonce"), F::B(vec![]), F::B(t)])?;
    run.ok("/webpush", &s(&w["body"]), &[b("ua_public"), b("auth_secret"), b("as_private"), b("salt"), b("plaintext")])?;
    let r6 = &k["rfc6979_p256_sha256"];
    let pubk = format!("04{}{}", s(&r6["ux"]), s(&r6["uy"]));
    for sig in r6["signatures"].as_array().unwrap() {
        let raw = format!("{}{}", s(&sig["r"]), s(&sig["s"]));
        let msg = s(&sig["message"]);
        run.ok("/sign", &raw, &[F::B(hex(&s(&r6["private_key"]))), F::S(&msg)])?;
        let (_, one) = run.call("/verify", &[F::B(hex(&pubk)), F::S(&msg), F::B(hex(&raw))])?; assert_eq!(one, b"1");
    }
    let jwt = s(&k["rfc8292"]["jwt"]);
    let parts: Vec<&str> = jwt.split('.').collect();
    let input = format!("{}.{}", parts[0], parts[1]);
    let sig = b64url(parts[2]);
    let (_, one) = run.call("/verify", &[F::B(hex(&s(&k["rfc8292"]["public_key"]))), F::S(&input), F::B(sig)])?; assert_eq!(one, b"1");
    run.status("/missing", 404, &[])?;
    Ok(())
}
fn b64url(s: &str) -> Vec<u8> {
    let val = |c: u8| match c { b'A'..=b'Z' => c - b'A', b'a'..=b'z' => c - b'a' + 26, b'0'..=b'9' => c - b'0' + 52, b'-' => 62, b'_' => 63, _ => panic!("b64") };
    let (mut out, mut acc, mut bits) = (Vec::new(), 0u32, 0);
    for c in s.bytes() { acc = (acc << 6) | val(c) as u32; bits += 6; if bits >= 8 { bits -= 8; out.push((acc >> bits) as u8); acc &= (1 << bits) - 1; } }
    out
}

fn main() -> R<()> {
    let a: Vec<String> = std::env::args().collect();
    let bytes = std::fs::read(&a[1])?;
    let kat: Value = serde_json::from_slice(&std::fs::read(&a[2])?)?;
    let rounds: u32 = a.get(3).map(|v| v.parse().unwrap()).unwrap_or(2);
    let app_sha = tohex(&Sha256::digest(&bytes));
    let mut results = Vec::new();
    for which in ["wasmtime", "wasmi"] {
        let req: Shared = Arc::new(Mutex::new(Req::default()));
        let mut boxed: Box<dyn Engine> = if which == "wasmtime" { Box::new(wasmtime_engine(&bytes, req.clone())?) } else { Box::new(wasmi_engine(&bytes, req.clone())?) };
        let start = std::time::Instant::now();
        let mut run = Run { e: boxed.as_mut(), req, requests: 0 };
        for _ in 0..rounds { round(&mut run, &kat)?; }
        results.push(json!({"engine": run.e.name(), "rounds": rounds, "requests": run.requests, "same_instance": true, "pending_zero": true,
            "http_imports": 13, "rfc8291_body_byte_exact": true, "rfc8292_example_verified": true, "elapsed_ms": start.elapsed().as_millis() as u64}));
    }
    println!("{}", json!({"accepted": true, "app_sha256": app_sha, "engines": results, "live_platform_effects": false}));
    Ok(())
}
