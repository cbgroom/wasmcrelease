use wasmc_std_core::{ByteBuffer, ByteError, ByteOrder, bytes};

fn read(buffer: &ByteBuffer, offset: u32, length: u32) -> Result<Vec<u8>, ByteError> {
    let list = bytes::read_range(buffer, offset, length)?;
    assert_eq!(list.len(), length as usize);
    assert_eq!(list.is_empty(), length == 0);
    let mut output = vec![0; list.len()];
    list.copy_to(&mut output);
    Ok(output)
}

#[unsafe(no_mangle)]
pub extern "C" fn qualify(length: u32) -> u32 {
    let input: Vec<u8> = (0..length).map(|index| (index % 251) as u8).collect();
    let buffer = bytes::from_list(&input);
    assert_eq!(bytes::len(&buffer), length);
    assert_eq!(read(&buffer, 0, length).unwrap(), input);
    bytes::extend_from_list(&buffer, &input).unwrap();
    assert_eq!(bytes::len(&buffer), length * 2);
    assert_eq!(
        read(&buffer, length - 3, 10).unwrap(),
        [&input[input.len() - 3..], &input[..7]].concat()
    );

    let patch = [u8::MAX, 0, 7, 42, 0, 19, 88, 123, 140];
    bytes::write_at(&buffer, length - 4, &patch).unwrap();
    assert_eq!(
        read(&buffer, length - 4, patch.len() as u32).unwrap(),
        patch
    );
    assert_eq!(
        bytes::write_at(&buffer, length * 2 - 1, &patch),
        Err(ByteError::Bounds)
    );
    assert_eq!(
        read(&buffer, length * 2 - 1, patch.len() as u32),
        Err(ByteError::Bounds)
    );
    assert_eq!(
        read(&buffer, length - 4, patch.len() as u32).unwrap(),
        patch
    );
    assert_eq!(read(&buffer, length * 2, 0).unwrap(), []);
    assert_eq!(bytes::len(&bytes::from_list(&[])), 0);

    macro_rules! check {
        ($write:ident, $read:ident, $value:expr) => {
            for (order, other) in [
                (ByteOrder::LittleEndian, ByteOrder::BigEndian),
                (ByteOrder::BigEndian, ByteOrder::LittleEndian),
            ] {
                let value = $value;
                assert_eq!(bytes::$write(&buffer, 1, order, value), Ok(()));
                assert_eq!(bytes::$read(&buffer, 1, order), Ok(value));
                assert_eq!(bytes::$read(&buffer, 1, other), Ok(value.swap_bytes()));
                assert_eq!(
                    bytes::$read(&buffer, u32::MAX, order),
                    Err(ByteError::Bounds)
                );
            }
        };
    }
    check!(write_s16, read_s16, -32477i16);
    check!(write_u16, read_u16, 0xf121u16);
    check!(write_s32, read_s32, 0x81234567u32 as i32);
    check!(write_u32, read_u32, 0xf1234567u32);
    check!(write_s64, read_s64, 0x8123456789abcdefu64 as i64);
    check!(write_u64, read_u64, 0xf123456789abcdefu64);
    bytes::len(&buffer)
}

#[unsafe(no_mangle)]
pub extern "C" fn qualify_staging_failure() -> u32 {
    let buffer = bytes::new();
    bytes::push(&buffer, 17);
    let attempted = [12u8; 17];
    assert_eq!(
        bytes::extend_from_list(&buffer, &attempted),
        Err(ByteError::Allocation)
    );
    assert_eq!(read(&buffer, 0, 1).unwrap(), [17]);
    bytes::extend_from_list(&buffer, &attempted).unwrap();
    assert_eq!(read(&buffer, 1, 17).unwrap(), attempted);
    bytes::len(&buffer)
}
