//! Component-model consumer for wasmc-crypto 0.0.1. It loads the exact
//! component.wasm, checks its digest against the generated SDK constant, links
//! no host imports, and drives every exported API on Wasmtime.
//! usage: cargo run --release -- <bundle-dir>
use serde_json::Value;
use sha2::{Digest, Sha256};
use std::time::Instant;
use wasmc_crypto_component::exports::wasmc::crypto::primitives::CryptoError as E;
use wasmc_crypto_component::wasmtime::component::{Component, Linker};
use wasmc_crypto_component::wasmtime::{Config, Engine, Store};
use wasmc_crypto_component::{LIB_COMPONENT_SHA256, Lib};

type R<T> = Result<T, Box<dyn std::error::Error>>;

fn unhex(s: &str) -> Vec<u8> { (0..s.len()).step_by(2).map(|i| u8::from_str_radix(&s[i..i + 2], 16).unwrap()).collect() }
fn hex(b: &[u8]) -> String { b.iter().map(|x| format!("{x:02x}")).collect() }
fn b64u(s: &str) -> Vec<u8> {
    let mut bits = 0u32; let mut n = 0; let mut out = Vec::new();
    for c in s.bytes() {
        let v = match c { b'A'..=b'Z' => c - b'A', b'a'..=b'z' => c - b'a' + 26, b'0'..=b'9' => c - b'0' + 52, b'-' => 62, b'_' => 63, _ => panic!("b64u") } as u32;
        bits = (bits << 6) | v; n += 6;
        if n >= 8 { n -= 8; out.push((bits >> n) as u8); bits &= (1 << n) - 1; }
    }
    out
}
fn cat(parts: &[&[u8]]) -> Vec<u8> { parts.concat() }

struct Ctx { store: Store<()>, lib: Lib }
macro_rules! call { ($c:expr, $f:ident $(, $a:expr)*) => {{ let s = &mut $c.store; $c.lib.wasmc_crypto_primitives().$f(s $(, $a)*)? }}; }

fn main() -> R<()> {
    let dir = std::path::PathBuf::from(std::env::args().nth(1).expect("bundle dir"));
    let bytes = std::fs::read(dir.join("root/component.wasm"))?;
    assert_eq!(hex(&Sha256::digest(&bytes)), LIB_COMPONENT_SHA256, "component digest");
    let kat: Value = serde_json::from_slice(&std::fs::read(dir.join("tests/kat.json"))?)?;
    let t0 = Instant::now();
    let engine = Engine::new(Config::new().wasm_component_model(true))?;
    let component = Component::new(&engine, &bytes)?;
    let compile_ms = t0.elapsed().as_secs_f64() * 1e3;
    let imports = component.component_type().imports(&engine).count();
    assert_eq!(imports, 0, "component must be import-free");
    let linker: Linker<()> = Linker::new(&engine);
    let t1 = Instant::now();
    let mut store = Store::new(&engine, ());
    let lib = Lib::instantiate(&mut store, &component, &linker)?;
    let instantiate_ms = t1.elapsed().as_secs_f64() * 1e3;
    let mut c = Ctx { store, lib };
    let mut checks = 0u32;
    let s = |v: &Value, k: &str| v[k].as_str().unwrap().to_string();

    // FIPS 180-4, RFC 4231, RFC 5869, RFC 6979.
    let abc = b"abc".to_vec();
    assert_eq!(hex(&call!(c, call_sha256, &abc).unwrap()), s(&kat["fips180"], "sha256")); checks += 1;
    assert_eq!(hex(&call!(c, call_sha384, &abc).unwrap()), s(&kat["fips180"], "sha384")); checks += 1;
    assert_eq!(hex(&call!(c, call_sha512, &abc).unwrap()), s(&kat["fips180"], "sha512")); checks += 1;
    for t in kat["rfc4231_hmac_sha256"].as_array().unwrap() {
        let (k, d, tag) = (unhex(&s(t, "key")), unhex(&s(t, "data")), s(t, "tag"));
        assert!(hex(&call!(c, call_hmac_sha256, &k, &d).unwrap()).starts_with(&tag)); checks += 1;
    }
    for t in kat["rfc5869_hkdf_sha256"].as_array().unwrap() {
        let l = t["length"].as_u64().unwrap() as u32;
        assert_eq!(hex(&call!(c, call_hkdf_sha256, &unhex(&s(t, "salt")), &unhex(&s(t, "ikm")), &unhex(&s(t, "info")), l).unwrap()), s(t, "okm")); checks += 1;
    }
    let e = &kat["rfc6979_p256_sha256"]; let d = unhex(&s(e, "private_key"));
    let pubk = unhex(&format!("04{}{}", s(e, "ux"), s(e, "uy")));
    assert_eq!(call!(c, call_p256_public_key, &d).unwrap(), pubk); checks += 1;
    for sig in e["signatures"].as_array().unwrap() {
        let m = s(sig, "message").into_bytes();
        let got = call!(c, call_p256_ecdsa_sign, &d, &m).unwrap();
        assert_eq!(hex(&got), format!("{}{}", s(sig, "r"), s(sig, "s"))); checks += 1;
        assert_eq!(call!(c, call_p256_ecdsa_verify, &pubk, &m, &got), Ok(true)); checks += 1;
    }

    // RFC 8291 Section 5, byte-exact, then receiver decrypt.
    let w = &kat["rfc8291"]; let g = |k: &str| unhex(&s(w, k));
    let webpush = |c: &mut Ctx, as_priv: &[u8], ua_pub: &[u8], auth: &[u8], salt: &[u8], pt: &[u8]| -> R<Vec<u8>> {
        let as_pub = call!(c, call_p256_public_key, as_priv).unwrap();
        let ecdh = call!(c, call_p256_ecdh, as_priv, ua_pub).unwrap();
        let prk_key = call!(c, call_hkdf_sha256_extract, auth, &ecdh).unwrap();
        let ikm = call!(c, call_hkdf_sha256_expand, &prk_key, &cat(&[b"WebPush: info\0", ua_pub, &as_pub]), 32).unwrap();
        let prk = call!(c, call_hkdf_sha256_extract, salt, &ikm).unwrap();
        let cek = call!(c, call_hkdf_sha256_expand, &prk, b"Content-Encoding: aes128gcm\0", 16).unwrap();
        let nonce = call!(c, call_hkdf_sha256_expand, &prk, b"Content-Encoding: nonce\0", 12).unwrap();
        let ct = call!(c, call_aes_gcm_encrypt, &cek, &nonce, &[], &cat(&[pt, &[2]])).unwrap();
        Ok(cat(&[salt, &[0, 0, 0x10, 0, 65], &as_pub, &ct]))
    };
    let body = webpush(&mut c, &g("as_private"), &g("ua_public"), &g("auth_secret"), &g("salt"), &g("plaintext"))?;
    assert_eq!(hex(&body), s(w, "body"), "RFC 8291 body"); checks += 1;
    assert_eq!(call!(c, call_aes_gcm_decrypt, &g("cek"), &g("nonce"), &[], &g("ciphertext")).unwrap(), g("padded_plaintext")); checks += 1;
    let mut bad = g("ciphertext"); bad[0] ^= 1;
    assert_eq!(call!(c, call_aes_gcm_decrypt, &g("cek"), &g("nonce"), &[], &bad), Err(E::AuthenticationFailed)); checks += 1;

    // RFC 8292 VAPID example JWT.
    let jwt = s(&kat["rfc8292"], "jwt"); let parts: Vec<&str> = jwt.split('.').collect();
    let input = format!("{}.{}", parts[0], parts[1]).into_bytes();
    let vk = unhex(&s(&kat["rfc8292"], "public_key"));
    assert_eq!(call!(c, call_p256_ecdsa_verify, &vk, &input, &b64u(parts[2])), Ok(true)); checks += 1;
    assert_eq!(call!(c, call_p256_ecdsa_verify, &vk, b"x", &b64u(parts[2])), Ok(false)); checks += 1;

    // Typed error results through the Component boundary.
    let mut off = pubk.clone(); off[64] ^= 1;
    assert_eq!(call!(c, call_p256_ecdh, &d, &off), Err(E::InvalidPublicKey)); checks += 1;
    assert_eq!(call!(c, call_p256_public_key, &[0u8; 32]), Err(E::InvalidPrivateKey)); checks += 1;
    assert_eq!(call!(c, call_aes_gcm_encrypt, &[0u8; 16], &[0u8; 8], &[], &[]), Err(E::InvalidNonce)); checks += 1;
    assert_eq!(call!(c, call_aes_gcm_encrypt, &[0u8; 24], &[0u8; 12], &[], &[]), Err(E::InvalidKey)); checks += 1;
    assert_eq!(call!(c, call_hkdf_sha256, &[], &[], &[], 8161), Err(E::InvalidLength)); checks += 1;
    assert_eq!(call!(c, call_sha256, &vec![0u8; (4 << 20) + 1]), Err(E::InputTooLarge)); checks += 1;
    assert_eq!(call!(c, call_p256_signature_from_der, &[0x30, 0x00]), Err(E::InvalidSignature)); checks += 1;

    // Persistent Store: 1000 complete RFC 8291 encryptions in the same instance.
    let t2 = Instant::now();
    let rounds = 1000;
    for _ in 0..rounds {
        let b = webpush(&mut c, &g("as_private"), &g("ua_public"), &g("auth_secret"), &g("salt"), &g("plaintext"))?;
        assert_eq!(b.len(), 144);
    }
    let webpush_us = t2.elapsed().as_secs_f64() * 1e6 / rounds as f64;
    let t3 = Instant::now();
    for _ in 0..rounds { assert_eq!(call!(c, call_p256_ecdsa_verify, &vk, &input, &b64u(parts[2])), Ok(true)); }
    let verify_us = t3.elapsed().as_secs_f64() * 1e6 / rounds as f64;
    let t4 = Instant::now();
    for _ in 0..rounds { let _ = call!(c, call_p256_ecdsa_sign, &d, &input).unwrap(); }
    let sign_us = t4.elapsed().as_secs_f64() * 1e6 / rounds as f64;
    assert_eq!(hex(&call!(c, call_sha256, &abc).unwrap()), s(&kat["fips180"], "sha256"));
    checks += 3;
    println!("{}", serde_json::json!({
        "schema": "wasmc-crypto.component-consumer/v1", "engine": "wasmtime 49.0.0 (component model, cranelift)",
        "component_sha256": LIB_COMPONENT_SHA256, "component_imports": imports, "checks": checks, "persistent_rounds": rounds * 3,
        "timing": { "compile_ms": compile_ms, "instantiate_ms": instantiate_ms, "webpush_rfc8291_encrypt_us": webpush_us,
                     "es256_verify_us": verify_us, "es256_sign_us": sign_us }, "accepted": true }));
    Ok(())
}
