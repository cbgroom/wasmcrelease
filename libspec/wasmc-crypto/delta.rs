//! Thin ordinary-Rust wrappers over reviewed RustCrypto crates. No algorithm
//! is implemented here; this module only validates encodings and bounds.
use aes_gcm::aead::{Aead, KeyInit, Payload};
use aes_gcm::{Aes128Gcm, Aes256Gcm, Nonce};
use hkdf::Hkdf;
use hmac::{Hmac, Mac};
use p256::ecdsa::signature::{Signer, Verifier};
use p256::ecdsa::{Signature, SigningKey, VerifyingKey};
use p256::elliptic_curve::sec1::ToEncodedPoint;
use p256::{FieldBytes, PublicKey, SecretKey};
use sha2::{Digest, Sha256, Sha384, Sha512};
use zeroize::Zeroizing;

/// Aggregate byte bound for all buffers of one call.
pub const MAX_INPUT_BYTES: usize = 4 << 20;
/// RFC 5869: L <= 255 * HashLen.
pub const MAX_HKDF_OUTPUT_BYTES: usize = 255 * 32;
const GCM_NONCE_BYTES: usize = 12;
const GCM_TAG_BYTES: usize = 16;
const P256_SCALAR_BYTES: usize = 32;
const P256_RAW_SIGNATURE_BYTES: usize = 64;
const P256_MAX_DER_SIGNATURE_BYTES: usize = 72;
const HMAC_SHA256_BYTES: usize = 32;

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum Error {
    InputTooLarge,
    InvalidLength,
    InvalidKey,
    InvalidNonce,
    InvalidPrivateKey,
    InvalidPublicKey,
    InvalidSignature,
    AuthenticationFailed,
}

type Secret = Zeroizing<Vec<u8>>;

fn bounded(parts: &[&[u8]]) -> Result<(), Error> {
    let mut total = 0usize;
    for part in parts {
        total = total.checked_add(part.len()).ok_or(Error::InputTooLarge)?;
    }
    if total > MAX_INPUT_BYTES { Err(Error::InputTooLarge) } else { Ok(()) }
}

pub fn sha256(data: Vec<u8>) -> Result<Vec<u8>, Error> {
    bounded(&[&data])?;
    Ok(Sha256::digest(&data).to_vec())
}

pub fn sha384(data: Vec<u8>) -> Result<Vec<u8>, Error> {
    bounded(&[&data])?;
    Ok(Sha384::digest(&data).to_vec())
}

pub fn sha512(data: Vec<u8>) -> Result<Vec<u8>, Error> {
    bounded(&[&data])?;
    Ok(Sha512::digest(&data).to_vec())
}

fn hmac(key: &[u8], data: &[u8]) -> Result<Hmac<Sha256>, Error> {
    let mut mac = <Hmac<Sha256> as Mac>::new_from_slice(key).map_err(|_| Error::InvalidKey)?;
    mac.update(data);
    Ok(mac)
}

pub fn hmac_sha256(key: Vec<u8>, data: Vec<u8>) -> Result<Vec<u8>, Error> {
    let key: Secret = Zeroizing::new(key);
    bounded(&[&key, &data])?;
    Ok(hmac(&key, &data)?.finalize().into_bytes().to_vec())
}

/// Constant-time comparison of a full 32-byte tag. Truncated tags are rejected.
pub fn hmac_sha256_verify(key: Vec<u8>, data: Vec<u8>, tag: Vec<u8>) -> Result<bool, Error> {
    let key: Secret = Zeroizing::new(key);
    bounded(&[&key, &data, &tag])?;
    if tag.len() != HMAC_SHA256_BYTES {
        return Err(Error::InvalidLength);
    }
    Ok(hmac(&key, &data)?.verify_slice(&tag).is_ok())
}

fn hkdf_length(length: u32) -> Result<usize, Error> {
    let length = usize::try_from(length).map_err(|_| Error::InvalidLength)?;
    if length == 0 || length > MAX_HKDF_OUTPUT_BYTES { Err(Error::InvalidLength) } else { Ok(length) }
}

pub fn hkdf_sha256(salt: Vec<u8>, ikm: Vec<u8>, info: Vec<u8>, length: u32) -> Result<Vec<u8>, Error> {
    let ikm: Secret = Zeroizing::new(ikm);
    bounded(&[&salt, &ikm, &info])?;
    let length = hkdf_length(length)?;
    let mut okm = vec![0u8; length];
    Hkdf::<Sha256>::new(Some(&salt), &ikm).expand(&info, &mut okm).map_err(|_| Error::InvalidLength)?;
    Ok(okm)
}

pub fn hkdf_sha256_extract(salt: Vec<u8>, ikm: Vec<u8>) -> Result<Vec<u8>, Error> {
    let ikm: Secret = Zeroizing::new(ikm);
    bounded(&[&salt, &ikm])?;
    let (prk, _) = Hkdf::<Sha256>::extract(Some(&salt), &ikm);
    Ok(prk.to_vec())
}

pub fn hkdf_sha256_expand(prk: Vec<u8>, info: Vec<u8>, length: u32) -> Result<Vec<u8>, Error> {
    let prk: Secret = Zeroizing::new(prk);
    bounded(&[&prk, &info])?;
    let length = hkdf_length(length)?;
    let hk = Hkdf::<Sha256>::from_prk(&prk).map_err(|_| Error::InvalidKey)?;
    let mut okm = vec![0u8; length];
    hk.expand(&info, &mut okm).map_err(|_| Error::InvalidLength)?;
    Ok(okm)
}

enum Gcm {
    Aes128(Aes128Gcm),
    Aes256(Aes256Gcm),
}

fn gcm(key: &[u8], nonce: &[u8]) -> Result<Gcm, Error> {
    if nonce.len() != GCM_NONCE_BYTES {
        return Err(Error::InvalidNonce);
    }
    match key.len() {
        16 => Aes128Gcm::new_from_slice(key).map(Gcm::Aes128).map_err(|_| Error::InvalidKey),
        32 => Aes256Gcm::new_from_slice(key).map(Gcm::Aes256).map_err(|_| Error::InvalidKey),
        _ => Err(Error::InvalidKey),
    }
}

/// Returns ciphertext || 16-byte tag. The caller owns nonce uniqueness per key.
pub fn aes_gcm_encrypt(key: Vec<u8>, nonce: Vec<u8>, aad: Vec<u8>, plaintext: Vec<u8>) -> Result<Vec<u8>, Error> {
    let key: Secret = Zeroizing::new(key);
    let plaintext: Secret = Zeroizing::new(plaintext);
    bounded(&[&key, &nonce, &aad, &plaintext])?;
    let cipher = gcm(&key, &nonce)?;
    let payload = Payload { msg: &plaintext, aad: &aad };
    let nonce = Nonce::from_slice(&nonce);
    match cipher {
        Gcm::Aes128(c) => c.encrypt(nonce, payload),
        Gcm::Aes256(c) => c.encrypt(nonce, payload),
    }
    .map_err(|_| Error::InvalidLength)
}

/// Accepts ciphertext || 16-byte tag. No plaintext is returned on failure.
pub fn aes_gcm_decrypt(key: Vec<u8>, nonce: Vec<u8>, aad: Vec<u8>, sealed: Vec<u8>) -> Result<Vec<u8>, Error> {
    let key: Secret = Zeroizing::new(key);
    bounded(&[&key, &nonce, &aad, &sealed])?;
    let cipher = gcm(&key, &nonce)?;
    if sealed.len() < GCM_TAG_BYTES {
        return Err(Error::InvalidLength);
    }
    let payload = Payload { msg: &sealed, aad: &aad };
    let nonce = Nonce::from_slice(&nonce);
    match cipher {
        Gcm::Aes128(c) => c.decrypt(nonce, payload),
        Gcm::Aes256(c) => c.decrypt(nonce, payload),
    }
    .map_err(|_| Error::AuthenticationFailed)
}

/// Exactly 32 big-endian bytes in [1, n-1]; no reduction or padding.
fn secret_key(bytes: &[u8]) -> Result<SecretKey, Error> {
    if bytes.len() != P256_SCALAR_BYTES {
        return Err(Error::InvalidPrivateKey);
    }
    SecretKey::from_bytes(FieldBytes::from_slice(bytes)).map_err(|_| Error::InvalidPrivateKey)
}

/// SEC1 compressed (33) or uncompressed (65) point on the curve, not identity.
fn public_key(bytes: &[u8]) -> Result<PublicKey, Error> {
    if bytes.len() != 33 && bytes.len() != 65 {
        return Err(Error::InvalidPublicKey);
    }
    PublicKey::from_sec1_bytes(bytes).map_err(|_| Error::InvalidPublicKey)
}

/// Returns the 65-byte uncompressed SEC1 public key.
pub fn p256_public_key(private_key: Vec<u8>) -> Result<Vec<u8>, Error> {
    let private_key: Secret = Zeroizing::new(private_key);
    let secret = secret_key(&private_key)?;
    Ok(secret.public_key().to_encoded_point(false).as_bytes().to_vec())
}

/// Returns the 32-byte affine x-coordinate shared secret (SEC1 / RFC 8291).
pub fn p256_ecdh(private_key: Vec<u8>, peer_public_key: Vec<u8>) -> Result<Vec<u8>, Error> {
    let private_key: Secret = Zeroizing::new(private_key);
    let secret = secret_key(&private_key)?;
    let peer = public_key(&peer_public_key)?;
    let shared = p256::ecdh::diffie_hellman(secret.to_nonzero_scalar(), peer.as_affine());
    Ok(shared.raw_secret_bytes().to_vec())
}

/// ECDSA P-256 with SHA-256 (ES256), deterministic RFC 6979 nonces.
/// Returns the 64-byte raw r || s (JOSE) encoding.
pub fn p256_ecdsa_sign(private_key: Vec<u8>, message: Vec<u8>) -> Result<Vec<u8>, Error> {
    let private_key: Secret = Zeroizing::new(private_key);
    bounded(&[&private_key, &message])?;
    let signing = SigningKey::from(secret_key(&private_key)?);
    let signature: Signature = signing.sign(&message);
    Ok(signature.to_bytes().to_vec())
}

/// Ok(false) means a well-formed signature that does not verify.
pub fn p256_ecdsa_verify(public_key_bytes: Vec<u8>, message: Vec<u8>, signature: Vec<u8>) -> Result<bool, Error> {
    bounded(&[&public_key_bytes, &message, &signature])?;
    let verifying = VerifyingKey::from(public_key(&public_key_bytes)?);
    if signature.len() != P256_RAW_SIGNATURE_BYTES {
        return Err(Error::InvalidSignature);
    }
    let signature = Signature::from_slice(&signature).map_err(|_| Error::InvalidSignature)?;
    Ok(verifying.verify(&message, &signature).is_ok())
}

pub fn p256_signature_to_der(signature: Vec<u8>) -> Result<Vec<u8>, Error> {
    if signature.len() != P256_RAW_SIGNATURE_BYTES {
        return Err(Error::InvalidSignature);
    }
    let signature = Signature::from_slice(&signature).map_err(|_| Error::InvalidSignature)?;
    Ok(signature.to_der().as_bytes().to_vec())
}

pub fn p256_signature_from_der(der: Vec<u8>) -> Result<Vec<u8>, Error> {
    if der.is_empty() || der.len() > P256_MAX_DER_SIGNATURE_BYTES {
        return Err(Error::InvalidSignature);
    }
    let signature = Signature::from_der(&der).map_err(|_| Error::InvalidSignature)?;
    Ok(signature.to_bytes().to_vec())
}

/// Authentication-only AES-GCM check. Ok(false) only for authentication failure;
/// key, nonce and length errors stay errors. The plaintext is zeroized.
pub fn aes_gcm_authenticate(key: Vec<u8>, nonce: Vec<u8>, aad: Vec<u8>, sealed: Vec<u8>) -> Result<bool, Error> {
    match aes_gcm_decrypt(key, nonce, aad, sealed) {
        Ok(plaintext) => {
            drop(Zeroizing::new(plaintext));
            Ok(true)
        }
        Err(Error::AuthenticationFailed) => Ok(false),
        Err(error) => Err(error),
    }
}

/// first || second. Bounded like every other call.
pub fn bytes_concat(mut first: Vec<u8>, second: Vec<u8>) -> Result<Vec<u8>, Error> {
    bounded(&[&first, &second])?;
    first.extend_from_slice(&second);
    Ok(first)
}

/// data[start..end]; start > end or end > len is invalid-length.
pub fn bytes_slice(data: Vec<u8>, start: u32, end: u32) -> Result<Vec<u8>, Error> {
    bounded(&[&data])?;
    let start = usize::try_from(start).map_err(|_| Error::InvalidLength)?;
    let end = usize::try_from(end).map_err(|_| Error::InvalidLength)?;
    if start > end || end > data.len() {
        return Err(Error::InvalidLength);
    }
    Ok(data[start..end].to_vec())
}

/// Field `index` of a frame of (u32 big-endian length, bytes) fields.
pub fn frame_field(frame: Vec<u8>, index: u32) -> Result<Vec<u8>, Error> {
    bounded(&[&frame])?;
    let mut at = 0usize;
    let mut current = 0u32;
    loop {
        let header = frame.get(at..at.checked_add(4).ok_or(Error::InvalidLength)?).ok_or(Error::InvalidLength)?;
        let length = u32::from_be_bytes([header[0], header[1], header[2], header[3]]) as usize;
        let start = at + 4;
        let end = start.checked_add(length).ok_or(Error::InvalidLength)?;
        let field = frame.get(start..end).ok_or(Error::InvalidLength)?;
        if current == index {
            return Ok(field.to_vec());
        }
        current = current.checked_add(1).ok_or(Error::InvalidLength)?;
        at = end;
    }
}

/// A frame field that is exactly four big-endian bytes.
pub fn frame_u32(frame: Vec<u8>, index: u32) -> Result<u32, Error> {
    let field = frame_field(frame, index)?;
    let bytes: [u8; 4] = field.as_slice().try_into().map_err(|_| Error::InvalidLength)?;
    Ok(u32::from_be_bytes(bytes))
}

/// frame || u32 big-endian len(field) || field.
pub fn frame_append(mut frame: Vec<u8>, field: Vec<u8>) -> Result<Vec<u8>, Error> {
    bounded(&[&frame, &field, &[0u8; 4]])?;
    let length = u32::try_from(field.len()).map_err(|_| Error::InputTooLarge)?;
    frame.extend_from_slice(&length.to_be_bytes());
    frame.extend_from_slice(&field);
    Ok(frame)
}

/// Length-revealing, content-constant-time equality.
pub fn bytes_equal(first: Vec<u8>, second: Vec<u8>) -> bool {
    if first.len() != second.len() {
        return false;
    }
    let mut difference = 0u8;
    for (a, b) in first.iter().zip(second.iter()) {
        difference |= a ^ b;
    }
    core::hint::black_box(difference) == 0
}
