use base64::{Engine as _, engine::general_purpose::STANDARD};
use indexmap::IndexMap;
use serde::{Deserialize, Serialize};
use std::cell::RefCell;
use std::ops::Range;

#[derive(Default)]
pub struct Text(RefCell<String>);
impl Text {
    pub fn new() -> Self {
        Self::default()
    }
    fn from_string(value: String) -> Self {
        Self(RefCell::new(value))
    }
    pub fn len(&self) -> u32 {
        self.0.borrow().len() as u32
    }
    pub fn is_empty(&self) -> bool {
        self.0.borrow().is_empty()
    }
    pub fn contains(&self, needle: &Self) -> bool {
        self.0.borrow().contains(&*needle.0.borrow())
    }
    pub fn starts_with(&self, prefix: &Self) -> bool {
        self.0.borrow().starts_with(&*prefix.0.borrow())
    }
    pub fn ends_with(&self, suffix: &Self) -> bool {
        self.0.borrow().ends_with(&*suffix.0.borrow())
    }
    pub fn push_str(&self, suffix: &Self) {
        let suffix = suffix.0.borrow().clone();
        self.0.borrow_mut().push_str(&suffix);
    }
    pub fn clear(&self) {
        self.0.borrow_mut().clear();
    }
}

#[derive(Default)]
pub struct StringList(RefCell<Vec<String>>);
impl StringList {
    pub fn new() -> Self {
        Self::default()
    }
    pub fn len(&self) -> u32 {
        self.0.borrow().len() as u32
    }
    pub fn is_empty(&self) -> bool {
        self.0.borrow().is_empty()
    }
    pub fn push(&self, item: &Text) {
        self.0.borrow_mut().push(item.0.borrow().clone());
    }
    pub fn pop(&self) -> Option<Text> {
        self.0.borrow_mut().pop().map(Text::from_string)
    }
    pub fn get(&self, index: u32) -> Option<Text> {
        self.0
            .borrow()
            .get(index as usize)
            .cloned()
            .map(Text::from_string)
    }
    pub fn reverse(&self) {
        self.0.borrow_mut().reverse();
    }
    pub fn clear(&self) {
        self.0.borrow_mut().clear();
    }
}

#[derive(Default)]
pub struct S32List(RefCell<Vec<i32>>);
impl S32List {
    pub fn new() -> Self {
        Self::default()
    }
    pub fn push(&self, item: i32) {
        self.0.borrow_mut().push(item);
    }
    pub fn len(&self) -> u32 {
        self.0.borrow().len() as u32
    }
    pub fn get(&self, index: u32) -> Option<i32> {
        self.0.borrow().get(index as usize).copied()
    }
    pub fn into_iterator(&self) -> S32Iterator {
        S32Iterator(RefCell::new(
            core::mem::take(&mut *self.0.borrow_mut()).into_iter(),
        ))
    }
}

#[derive(Default)]
pub struct S32Map(RefCell<IndexMap<i32, i32>>);
impl S32Map {
    pub fn new() -> Self {
        Self::default()
    }
    pub fn len(&self) -> u32 {
        self.0.borrow().len() as u32
    }
    pub fn is_empty(&self) -> bool {
        self.0.borrow().is_empty()
    }
    pub fn contains_key(&self, key: i32) -> bool {
        self.0.borrow().contains_key(&key)
    }
    pub fn get(&self, key: i32) -> Option<i32> {
        self.0.borrow().get(&key).copied()
    }
    pub fn insert(&self, key: i32, item: i32) -> Option<i32> {
        self.0.borrow_mut().insert(key, item)
    }
    pub fn remove(&self, key: i32) -> Option<i32> {
        self.0.borrow_mut().swap_remove(&key)
    }
    pub fn clear(&self) {
        self.0.borrow_mut().clear();
    }
}

pub struct S32Iterator(RefCell<std::vec::IntoIter<i32>>);
impl S32Iterator {
    pub fn next(&self) -> Option<i32> {
        self.0.borrow_mut().next()
    }
    pub fn count(&self) -> u32 {
        self.0.borrow_mut().by_ref().count() as u32
    }
    pub fn fold_add(&self, initial: i32) -> i32 {
        self.0
            .borrow_mut()
            .by_ref()
            .fold(initial, i32::wrapping_add)
    }
}

#[derive(Default)]
pub struct ByteBuffer(RefCell<Vec<u8>>);

#[derive(Clone, Copy, Debug, Eq, PartialEq)]
pub enum ByteError {
    Bounds,
    Allocation,
}

fn byte_range(offset: u32, length: usize, available: usize) -> Result<Range<usize>, ByteError> {
    let start = offset as usize;
    let end = start.checked_add(length).ok_or(ByteError::Bounds)?;
    if end > available {
        return Err(ByteError::Bounds);
    }
    Ok(start..end)
}

fn reserve_bytes(value: &mut Vec<u8>, additional: usize) -> Result<(), ByteError> {
    // Keep amortized growth when it fits, then retry with only the required capacity.
    value
        .try_reserve(additional)
        .or_else(|_| value.try_reserve_exact(additional))
        .map_err(|_| ByteError::Allocation)
}

impl ByteBuffer {
    pub fn new() -> Self {
        Self::default()
    }
    pub fn len(&self) -> u32 {
        self.0.borrow().len() as u32
    }
    pub fn from_list(source: Vec<u8>) -> Self {
        Self(RefCell::new(source))
    }
    pub fn read_range(&self, offset: u32, length: u32) -> Result<Vec<u8>, ByteError> {
        let value = self.0.borrow();
        let range = byte_range(offset, length as usize, value.len())?;
        let mut output = Vec::new();
        output
            .try_reserve_exact(range.len())
            .map_err(|_| ByteError::Allocation)?;
        output.extend_from_slice(&value[range]);
        Ok(output)
    }
    pub fn extend_from_list(&self, source: Vec<u8>) -> Result<(), ByteError> {
        let mut value = self.0.borrow_mut();
        if value.is_empty() && source.len() > value.capacity() {
            *value = source;
            return Ok(());
        }
        reserve_bytes(&mut value, source.len())?;
        value.extend_from_slice(&source);
        Ok(())
    }
    pub fn write_at(&self, offset: u32, source: &[u8]) -> Result<(), ByteError> {
        let mut value = self.0.borrow_mut();
        let range = byte_range(offset, source.len(), value.len())?;
        value[range].copy_from_slice(source);
        Ok(())
    }
    pub fn copy_within(&self, source: u32, target: u32, length: u32) -> Result<(), ByteError> {
        let mut value = self.0.borrow_mut();
        let source = byte_range(source, length as usize, value.len())?;
        let target = byte_range(target, length as usize, value.len())?;
        value.copy_within(source, target.start);
        Ok(())
    }
    pub fn resize(&self, length: u32, fill: u8) -> Result<(), ByteError> {
        let mut value = self.0.borrow_mut();
        let length = length as usize;
        if length > value.len() {
            let additional = length - value.len();
            reserve_bytes(&mut value, additional)?;
        }
        value.resize(length, fill);
        Ok(())
    }
    pub fn truncate(&self, length: u32) {
        self.0.borrow_mut().truncate(length as usize);
    }
    pub fn read_fixed<const WIDTH: usize, T>(
        &self,
        offset: u32,
        decode: impl FnOnce([u8; WIDTH]) -> T,
    ) -> Result<T, ByteError> {
        let value = self.0.borrow();
        let range = byte_range(offset, WIDTH, value.len())?;
        let mut bytes = [0; WIDTH];
        bytes.copy_from_slice(&value[range]);
        Ok(decode(bytes))
    }
    pub fn push(&self, item: u8) {
        let mut value = self.0.borrow_mut();
        value.push(item);
    }
    pub fn byte_at(&self, index: u32) -> Option<u8> {
        self.0.borrow().get(index as usize).copied()
    }
    pub fn clear(&self) {
        self.0.borrow_mut().clear();
    }
    pub fn set(&self, index: u32, item: u8) -> bool {
        match self.0.borrow_mut().get_mut(index as usize) {
            Some(value) => {
                *value = item;
                true
            }
            None => false,
        }
    }
    pub fn contains(&self, needle: &Self) -> bool {
        let value = self.0.borrow();
        let needle = needle.0.borrow();
        needle.is_empty()
            || value
                .windows(needle.len())
                .any(|window| window == needle.as_slice())
    }
    pub fn count_byte(&self, item: u8) -> u32 {
        self.0.borrow().iter().filter(|v| **v == item).count() as u32
    }
    pub fn eq(&self, right: &Self) -> bool {
        *self.0.borrow() == *right.0.borrow()
    }
    fn replace(&self, value: Vec<u8>) -> bool {
        *self.0.borrow_mut() = value;
        true
    }
}

pub fn encode_base64(value: &ByteBuffer, output: &ByteBuffer) -> bool {
    let encoded = STANDARD.encode(value.0.borrow().as_slice());
    output.replace(encoded.into_bytes())
}
pub fn decode_base64(value: &ByteBuffer, output: &ByteBuffer) -> bool {
    let Ok(decoded) = STANDARD.decode(value.0.borrow().as_slice()) else {
        return false;
    };
    output.replace(decoded)
}
pub fn encode_hex(value: &ByteBuffer, output: &ByteBuffer) -> bool {
    let encoded = hex::encode(value.0.borrow().as_slice());
    output.replace(encoded.into_bytes())
}
pub fn decode_hex(value: &ByteBuffer, output: &ByteBuffer) -> bool {
    let Ok(decoded) = hex::decode(value.0.borrow().as_slice()) else {
        return false;
    };
    output.replace(decoded)
}
pub fn parse_s32(value: &ByteBuffer) -> Option<i32> {
    std::str::from_utf8(value.0.borrow().as_slice())
        .ok()?
        .parse()
        .ok()
}
pub fn format_s32(value: i32, output: &ByteBuffer) -> bool {
    output.replace(value.to_string().into_bytes())
}

pub fn option_is_none(value: Option<i32>) -> bool {
    value.is_none()
}
pub fn option_is_some(value: Option<i32>) -> bool {
    value.is_some()
}
pub fn option_unwrap_or(value: Option<i32>, fallback: i32) -> i32 {
    value.unwrap_or(fallback)
}
pub fn result_is_err(value: Result<i32, i32>) -> bool {
    value.is_err()
}
pub fn result_is_ok(value: Result<i32, i32>) -> bool {
    value.is_ok()
}
pub fn result_unwrap_or(value: Result<i32, i32>, fallback: i32) -> i32 {
    value.unwrap_or(fallback)
}

#[derive(Deserialize, Serialize)]
struct PlainReading {
    id: i32,
    value: i32,
    active: bool,
}
#[derive(Clone, Deserialize, Serialize)]
struct LabeledReading {
    label: String,
    id: i32,
    value: i32,
    active: bool,
}

pub fn is_reading(input: &ByteBuffer) -> bool {
    serde_json::from_slice::<PlainReading>(input.0.borrow().as_slice()).is_ok()
}
pub fn write_reading(id: i32, value: i32, active: bool, output: &ByteBuffer) -> bool {
    let Ok(encoded) = serde_json::to_vec(&PlainReading { id, value, active }) else {
        return false;
    };
    output.replace(encoded)
}
pub fn from_utf8(input: &ByteBuffer) -> Option<Text> {
    let bytes = input.0.borrow();
    Some(Text::from_string(
        std::str::from_utf8(&bytes).ok()?.to_owned(),
    ))
}

pub struct Reading(LabeledReading);
impl Reading {
    pub fn parse(input: &ByteBuffer) -> Option<Self> {
        let value: LabeledReading = serde_json::from_slice(input.0.borrow().as_slice()).ok()?;
        Some(Self(value))
    }
    pub fn label(&self) -> Text {
        Text::from_string(self.0.label.clone())
    }
    pub fn id(&self) -> i32 {
        self.0.id
    }
    pub fn value(&self) -> i32 {
        self.0.value
    }
    pub fn active(&self) -> bool {
        self.0.active
    }
    pub fn write(&self, output: &ByteBuffer) -> bool {
        let Ok(encoded) = serde_json::to_vec(&self.0) else {
            return false;
        };
        output.replace(encoded)
    }
}

pub struct ReadingList(Vec<LabeledReading>);
impl ReadingList {
    pub fn parse(input: &ByteBuffer) -> Option<Self> {
        let values: Vec<LabeledReading> =
            serde_json::from_slice(input.0.borrow().as_slice()).ok()?;
        Some(Self(values))
    }
    pub fn len(&self) -> u32 {
        self.0.len() as u32
    }
    pub fn get(&self, index: u32) -> Option<Reading> {
        self.0.get(index as usize).cloned().map(Reading)
    }
    pub fn write(&self, output: &ByteBuffer) -> bool {
        let Ok(encoded) = serde_json::to_vec(&self.0) else {
            return false;
        };
        output.replace(encoded)
    }
}

pub struct ReadingMap(RefCell<IndexMap<String, LabeledReading>>);
impl ReadingMap {
    pub fn parse(input: &ByteBuffer) -> Option<Self> {
        let values: IndexMap<String, LabeledReading> =
            serde_json::from_slice(input.0.borrow().as_slice()).ok()?;
        Some(Self(RefCell::new(values)))
    }
    pub fn len(&self) -> u32 {
        self.0.borrow().len() as u32
    }
    pub fn contains_key(&self, key: &Text) -> bool {
        self.0.borrow().contains_key(&*key.0.borrow())
    }
    pub fn get(&self, key: &Text) -> Option<Reading> {
        self.0.borrow().get(&*key.0.borrow()).cloned().map(Reading)
    }
    pub fn insert(&self, key: &Text, item: &Reading) -> Option<Reading> {
        let key = key.0.borrow().clone();
        let mut values = self.0.borrow_mut();
        values.insert(key, item.0.clone()).map(Reading)
    }
    pub fn write(&self, output: &ByteBuffer) -> bool {
        let Ok(encoded) = serde_json::to_vec(&*self.0.borrow()) else {
            return false;
        };
        output.replace(encoded)
    }
}

#[cfg(test)]
mod memory_tests {
    use super::*;
    #[test]
    fn bytes_utf8_and_encoding_are_not_fixture_bounded() {
        let input = ByteBuffer::new();
        let value = "a\0雪🦀".repeat(256 * 1024);
        for byte in value.bytes() {
            input.push(byte);
        }
        assert_eq!(from_utf8(&input).unwrap().len() as usize, value.len());
        let encoded = ByteBuffer::new();
        assert!(encode_base64(&input, &encoded));
        assert!(encoded.len() > input.len());
        let decoded = ByteBuffer::new();
        assert!(decode_base64(&encoded, &decoded));
        assert!(input.eq(&decoded));
        let invalid = ByteBuffer::new();
        invalid.push(255);
        assert!(from_utf8(&invalid).is_none());
    }
    #[test]
    fn structured_lists_maps_keys_labels_and_output_follow_memory() {
        let row = serde_json::json!({"id":1,"value":2,"active":true,"label":"雪".repeat(2048)});
        let input = ByteBuffer::new();
        assert!(input.replace(serde_json::to_vec(&vec![row.clone(); 1024]).unwrap()));
        let list = ReadingList::parse(&input).unwrap();
        assert_eq!(list.len(), 1024);
        assert_eq!(list.get(1023).unwrap().label().len(), 6144);
        let output = ByteBuffer::new();
        assert!(list.write(&output));
        assert!(output.len() > 2 * 1024 * 1024);
        let map_input = ByteBuffer::new();
        assert!(map_input.replace(b"{}".to_vec()));
        let map = ReadingMap::parse(&map_input).unwrap();
        let row_input = ByteBuffer::new();
        assert!(row_input.replace(serde_json::to_vec(&row).unwrap()));
        let reading = Reading::parse(&row_input).unwrap();
        for n in 0..10000 {
            assert!(
                map.insert(
                    &Text::from_string(format!("{n:08}-{}", "key".repeat(40))),
                    &reading
                )
                .is_none()
            );
        }
        assert_eq!(map.len(), 10000);
        assert!(map.write(&output));
        assert!(output.len() > 60 * 1024 * 1024);
        let reparsed = ReadingMap::parse(&output).unwrap();
        assert_eq!(reparsed.len(), 10000);
    }
}
