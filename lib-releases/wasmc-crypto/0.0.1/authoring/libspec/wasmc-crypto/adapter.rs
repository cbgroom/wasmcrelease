use crate::delta;
use crate::exports::wasmc::crypto::primitives::{CryptoError, Guest};

pub struct Adapter;

fn map_error(error: delta::Error) -> CryptoError {
    match error {
        delta::Error::InputTooLarge => CryptoError::InputTooLarge,
        delta::Error::InvalidLength => CryptoError::InvalidLength,
        delta::Error::InvalidKey => CryptoError::InvalidKey,
        delta::Error::InvalidNonce => CryptoError::InvalidNonce,
        delta::Error::InvalidPrivateKey => CryptoError::InvalidPrivateKey,
        delta::Error::InvalidPublicKey => CryptoError::InvalidPublicKey,
        delta::Error::InvalidSignature => CryptoError::InvalidSignature,
        delta::Error::AuthenticationFailed => CryptoError::AuthenticationFailed,
    }
}

type Bytes = Result<Vec<u8>, CryptoError>;

impl Guest for Adapter {
    fn sha256(data: Vec<u8>) -> Bytes { delta::sha256(data).map_err(map_error) }
    fn sha384(data: Vec<u8>) -> Bytes { delta::sha384(data).map_err(map_error) }
    fn sha512(data: Vec<u8>) -> Bytes { delta::sha512(data).map_err(map_error) }
    fn hmac_sha256(key: Vec<u8>, data: Vec<u8>) -> Bytes { delta::hmac_sha256(key, data).map_err(map_error) }
    fn hmac_sha256_verify(key: Vec<u8>, data: Vec<u8>, tag: Vec<u8>) -> Result<bool, CryptoError> {
        delta::hmac_sha256_verify(key, data, tag).map_err(map_error)
    }
    fn hkdf_sha256(salt: Vec<u8>, ikm: Vec<u8>, info: Vec<u8>, length: u32) -> Bytes {
        delta::hkdf_sha256(salt, ikm, info, length).map_err(map_error)
    }
    fn hkdf_sha256_extract(salt: Vec<u8>, ikm: Vec<u8>) -> Bytes { delta::hkdf_sha256_extract(salt, ikm).map_err(map_error) }
    fn hkdf_sha256_expand(prk: Vec<u8>, info: Vec<u8>, length: u32) -> Bytes {
        delta::hkdf_sha256_expand(prk, info, length).map_err(map_error)
    }
    fn aes_gcm_encrypt(key: Vec<u8>, nonce: Vec<u8>, aad: Vec<u8>, plaintext: Vec<u8>) -> Bytes {
        delta::aes_gcm_encrypt(key, nonce, aad, plaintext).map_err(map_error)
    }
    fn aes_gcm_decrypt(key: Vec<u8>, nonce: Vec<u8>, aad: Vec<u8>, sealed: Vec<u8>) -> Bytes {
        delta::aes_gcm_decrypt(key, nonce, aad, sealed).map_err(map_error)
    }
    fn p256_public_key(private_key: Vec<u8>) -> Bytes { delta::p256_public_key(private_key).map_err(map_error) }
    fn p256_ecdh(private_key: Vec<u8>, peer_public_key: Vec<u8>) -> Bytes {
        delta::p256_ecdh(private_key, peer_public_key).map_err(map_error)
    }
    fn p256_ecdsa_sign(private_key: Vec<u8>, message: Vec<u8>) -> Bytes {
        delta::p256_ecdsa_sign(private_key, message).map_err(map_error)
    }
    fn p256_ecdsa_verify(public_key: Vec<u8>, message: Vec<u8>, signature: Vec<u8>) -> Result<bool, CryptoError> {
        delta::p256_ecdsa_verify(public_key, message, signature).map_err(map_error)
    }
    fn p256_signature_to_der(signature: Vec<u8>) -> Bytes { delta::p256_signature_to_der(signature).map_err(map_error) }
    fn p256_signature_from_der(der: Vec<u8>) -> Bytes { delta::p256_signature_from_der(der).map_err(map_error) }
}
