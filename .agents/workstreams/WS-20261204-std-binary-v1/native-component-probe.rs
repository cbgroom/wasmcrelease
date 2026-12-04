use wasmc_std_component::exports::wasmc::std::bytes::{ByteError, ByteOrder};
use wasmc_std_component::{LIB_ARTIFACT_SHA256, LIB_COMPONENT_SHA256, LIB_VERSION, Lib, wasmtime};

fn main() -> Result<(), Box<dyn std::error::Error>> {
    let path = std::env::args().nth(1).ok_or("missing Component path")?;
    let engine = wasmtime::Engine::default();
    let component = wasmtime::component::Component::from_file(&engine, path)?;
    let mut store = wasmtime::Store::new(&engine, ());
    let linker = wasmtime::component::Linker::new(&engine);
    let lib = Lib::instantiate(&mut store, &component, &linker)?;
    let bytes = lib.wasmc_std_bytes();
    let eight_mib = 8 * 1024 * 1024;
    let input: Vec<u8> = (0..eight_mib).map(|i| (i ^ (i >> 7)) as u8).collect();
    let buffer = bytes.call_from_list(&mut store, &input)?;
    assert_eq!(
        bytes.call_extend_from_list(&mut store, buffer, &input)?,
        Ok(())
    );
    assert_eq!(bytes.call_len(&mut store, buffer)?, 2 * eight_mib);
    assert_eq!(
        bytes.call_read_range(&mut store, buffer, eight_mib, eight_mib)?,
        Ok(input)
    );
    assert_eq!(
        bytes.call_write_at(&mut store, buffer, 1, &[1, 2, 3, 4])?,
        Ok(())
    );
    assert_eq!(bytes.call_copy_within(&mut store, buffer, 1, 2, 4)?, Ok(()));
    assert_eq!(
        bytes.call_read_range(&mut store, buffer, 1, 5)?,
        Ok(vec![1, 1, 2, 3, 4])
    );
    for order in [ByteOrder::LittleEndian, ByteOrder::BigEndian] {
        assert_eq!(
            bytes.call_write_u16(&mut store, buffer, 1, order, 0x8102)?,
            Ok(())
        );
        assert_eq!(
            bytes.call_read_u16(&mut store, buffer, 1, order)?,
            Ok(0x8102)
        );
        assert_eq!(
            bytes.call_write_s16(&mut store, buffer, 1, order, i16::MIN)?,
            Ok(())
        );
        assert_eq!(
            bytes.call_read_s16(&mut store, buffer, 1, order)?,
            Ok(i16::MIN)
        );
        assert_eq!(
            bytes.call_write_u32(&mut store, buffer, 1, order, u32::MAX)?,
            Ok(())
        );
        assert_eq!(
            bytes.call_read_u32(&mut store, buffer, 1, order)?,
            Ok(u32::MAX)
        );
        assert_eq!(
            bytes.call_write_s32(&mut store, buffer, 1, order, i32::MIN)?,
            Ok(())
        );
        assert_eq!(
            bytes.call_read_s32(&mut store, buffer, 1, order)?,
            Ok(i32::MIN)
        );
        assert_eq!(
            bytes.call_write_u64(&mut store, buffer, 1, order, u64::MAX)?,
            Ok(())
        );
        assert_eq!(
            bytes.call_read_u64(&mut store, buffer, 1, order)?,
            Ok(u64::MAX)
        );
        assert_eq!(
            bytes.call_write_s64(&mut store, buffer, 1, order, i64::MIN)?,
            Ok(())
        );
        assert_eq!(
            bytes.call_read_s64(&mut store, buffer, 1, order)?,
            Ok(i64::MIN)
        );
    }
    assert_eq!(
        bytes.call_resize(&mut store, buffer, 2 * eight_mib + 3, 0xfe)?,
        Ok(())
    );
    assert_eq!(
        bytes.call_read_range(&mut store, buffer, 2 * eight_mib, 3)?,
        Ok(vec![0xfe; 3])
    );
    assert_eq!(
        bytes.call_write_at(&mut store, buffer, 2 * eight_mib + 1, &[0; 3])?,
        Err(ByteError::Bounds)
    );
    assert_eq!(
        bytes.call_read_range(&mut store, buffer, 2 * eight_mib, 3)?,
        Ok(vec![0xfe; 3])
    );
    bytes.call_truncate(&mut store, buffer, 2 * eight_mib)?;
    assert_eq!(bytes.call_len(&mut store, buffer)?, 2 * eight_mib);
    buffer.resource_drop(&mut store)?;
    assert_eq!(LIB_VERSION, "1.6.0");
    println!(
        r#"{{"accepted":true,"rust_edition":"2024","wasmtime":"49.0.0","generated_component_sdk":true,"input_bytes":8388608,"peak_buffer_bytes":16777219,"numeric_cases":12,"bounds_atomicity":true,"resource_dropped":true,"core_sha256":"{LIB_ARTIFACT_SHA256}","component_sha256":"{LIB_COMPONENT_SHA256}"}}"#
    );
    Ok(())
}
