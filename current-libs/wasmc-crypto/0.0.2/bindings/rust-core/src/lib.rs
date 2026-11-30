#![allow(static_mut_refs, unsafe_op_in_unsafe_fn)]
// Generated dependency-free Canonical value SDK.
pub const LIB_PACKAGE: &str = "wasmc-crypto";
pub const LIB_VERSION: &str = "0.0.2";
pub const LIB_WIT_SHA256: &str = "81c0f50f59234ac3ddb27c2aee9eaaba314850f32a86a7d47acf5225f3bf1dad";
pub const LIB_ARTIFACT_SHA256: &str = "6082e9be76cef36aaf0f6d2e0b5a1cf578eae2fce50a84a46c57c123c2288c24";
pub const LIB_IMPORT_MODULE: &str = "wasmc:lib/wasmc-crypto@0.0.2";
/* Upstream wit-bindgen runtime LICENSE-MIT
Permission is hereby granted, free of charge, to any
person obtaining a copy of this software and associated
documentation files (the "Software"), to deal in the
Software without restriction, including without
limitation the rights to use, copy, modify, merge,
publish, distribute, sublicense, and/or sell copies of
the Software, and to permit persons to whom the Software
is furnished to do so, subject to the following
conditions:

The above copyright notice and this permission notice
shall be included in all copies or substantial portions
of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF
ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED
TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A
PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT
SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY
CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION
OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR
IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER
DEALINGS IN THE SOFTWARE.
*/
/* Upstream wit-bindgen runtime LICENSE-APACHE
                              Apache License
                        Version 2.0, January 2004
                     http://www.apache.org/licenses/

TERMS AND CONDITIONS FOR USE, REPRODUCTION, AND DISTRIBUTION

1. Definitions.

   "License" shall mean the terms and conditions for use, reproduction,
   and distribution as defined by Sections 1 through 9 of this document.

   "Licensor" shall mean the copyright owner or entity authorized by
   the copyright owner that is granting the License.

   "Legal Entity" shall mean the union of the acting entity and all
   other entities that control, are controlled by, or are under common
   control with that entity. For the purposes of this definition,
   "control" means (i) the power, direct or indirect, to cause the
   direction or management of such entity, whether by contract or
   otherwise, or (ii) ownership of fifty percent (50%) or more of the
   outstanding shares, or (iii) beneficial ownership of such entity.

   "You" (or "Your") shall mean an individual or Legal Entity
   exercising permissions granted by this License.

   "Source" form shall mean the preferred form for making modifications,
   including but not limited to software source code, documentation
   source, and configuration files.

   "Object" form shall mean any form resulting from mechanical
   transformation or translation of a Source form, including but
   not limited to compiled object code, generated documentation,
   and conversions to other media types.

   "Work" shall mean the work of authorship, whether in Source or
   Object form, made available under the License, as indicated by a
   copyright notice that is included in or attached to the work
   (an example is provided in the Appendix below).

   "Derivative Works" shall mean any work, whether in Source or Object
   form, that is based on (or derived from) the Work and for which the
   editorial revisions, annotations, elaborations, or other modifications
   represent, as a whole, an original work of authorship. For the purposes
   of this License, Derivative Works shall not include works that remain
   separable from, or merely link (or bind by name) to the interfaces of,
   the Work and Derivative Works thereof.

   "Contribution" shall mean any work of authorship, including
   the original version of the Work and any modifications or additions
   to that Work or Derivative Works thereof, that is intentionally
   submitted to Licensor for inclusion in the Work by the copyright owner
   or by an individual or Legal Entity authorized to submit on behalf of
   the copyright owner. For the purposes of this definition, "submitted"
   means any form of electronic, verbal, or written communication sent
   to the Licensor or its representatives, including but not limited to
   communication on electronic mailing lists, source code control systems,
   and issue tracking systems that are managed by, or on behalf of, the
   Licensor for the purpose of discussing and improving the Work, but
   excluding communication that is conspicuously marked or otherwise
   designated in writing by the copyright owner as "Not a Contribution."

   "Contributor" shall mean Licensor and any individual or Legal Entity
   on behalf of whom a Contribution has been received by Licensor and
   subsequently incorporated within the Work.

2. Grant of Copyright License. Subject to the terms and conditions of
   this License, each Contributor hereby grants to You a perpetual,
   worldwide, non-exclusive, no-charge, royalty-free, irrevocable
   copyright license to reproduce, prepare Derivative Works of,
   publicly display, publicly perform, sublicense, and distribute the
   Work and such Derivative Works in Source or Object form.

3. Grant of Patent License. Subject to the terms and conditions of
   this License, each Contributor hereby grants to You a perpetual,
   worldwide, non-exclusive, no-charge, royalty-free, irrevocable
   (except as stated in this section) patent license to make, have made,
   use, offer to sell, sell, import, and otherwise transfer the Work,
   where such license applies only to those patent claims licensable
   by such Contributor that are necessarily infringed by their
   Contribution(s) alone or by combination of their Contribution(s)
   with the Work to which such Contribution(s) was submitted. If You
   institute patent litigation against any entity (including a
   cross-claim or counterclaim in a lawsuit) alleging that the Work
   or a Contribution incorporated within the Work constitutes direct
   or contributory patent infringement, then any patent licenses
   granted to You under this License for that Work shall terminate
   as of the date such litigation is filed.

4. Redistribution. You may reproduce and distribute copies of the
   Work or Derivative Works thereof in any medium, with or without
   modifications, and in Source or Object form, provided that You
   meet the following conditions:

   (a) You must give any other recipients of the Work or
       Derivative Works a copy of this License; and

   (b) You must cause any modified files to carry prominent notices
       stating that You changed the files; and

   (c) You must retain, in the Source form of any Derivative Works
       that You distribute, all copyright, patent, trademark, and
       attribution notices from the Source form of the Work,
       excluding those notices that do not pertain to any part of
       the Derivative Works; and

   (d) If the Work includes a "NOTICE" text file as part of its
       distribution, then any Derivative Works that You distribute must
       include a readable copy of the attribution notices contained
       within such NOTICE file, excluding those notices that do not
       pertain to any part of the Derivative Works, in at least one
       of the following places: within a NOTICE text file distributed
       as part of the Derivative Works; within the Source form or
       documentation, if provided along with the Derivative Works; or,
       within a display generated by the Derivative Works, if and
       wherever such third-party notices normally appear. The contents
       of the NOTICE file are for informational purposes only and
       do not modify the License. You may add Your own attribution
       notices within Derivative Works that You distribute, alongside
       or as an addendum to the NOTICE text from the Work, provided
       that such additional attribution notices cannot be construed
       as modifying the License.

   You may add Your own copyright statement to Your modifications and
   may provide additional or different license terms and conditions
   for use, reproduction, or distribution of Your modifications, or
   for any such Derivative Works as a whole, provided Your use,
   reproduction, and distribution of the Work otherwise complies with
   the conditions stated in this License.

5. Submission of Contributions. Unless You explicitly state otherwise,
   any Contribution intentionally submitted for inclusion in the Work
   by You to the Licensor shall be under the terms and conditions of
   this License, without any additional terms or conditions.
   Notwithstanding the above, nothing herein shall supersede or modify
   the terms of any separate license agreement you may have executed
   with Licensor regarding such Contributions.

6. Trademarks. This License does not grant permission to use the trade
   names, trademarks, service marks, or product names of the Licensor,
   except as required for reasonable and customary use in describing the
   origin of the Work and reproducing the content of the NOTICE file.

7. Disclaimer of Warranty. Unless required by applicable law or
   agreed to in writing, Licensor provides the Work (and each
   Contributor provides its Contributions) on an "AS IS" BASIS,
   WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or
   implied, including, without limitation, any warranties or conditions
   of TITLE, NON-INFRINGEMENT, MERCHANTABILITY, or FITNESS FOR A
   PARTICULAR PURPOSE. You are solely responsible for determining the
   appropriateness of using or redistributing the Work and assume any
   risks associated with Your exercise of permissions under this License.

8. Limitation of Liability. In no event and under no legal theory,
   whether in tort (including negligence), contract, or otherwise,
   unless required by applicable law (such as deliberate and grossly
   negligent acts) or agreed to in writing, shall any Contributor be
   liable to You for damages, including any direct, indirect, special,
   incidental, or consequential damages of any character arising as a
   result of this License or out of the use or inability to use the
   Work (including but not limited to damages for loss of goodwill,
   work stoppage, computer failure or malfunction, or any and all
   other commercial damages or losses), even if such Contributor
   has been advised of the possibility of such damages.

9. Accepting Warranty or Additional Liability. While redistributing
   the Work or Derivative Works thereof, You may choose to offer,
   and charge a fee for, acceptance of support, warranty, indemnity,
   or other liability obligations and/or rights consistent with this
   License. However, in accepting such obligations, You may act only
   on Your own behalf and on Your sole responsibility, not on behalf
   of any other Contributor, and only if You agree to indemnify,
   defend, and hold each Contributor harmless for any liability
   incurred by, or claims asserted against, such Contributor by reason
   of your accepting any such warranty or additional liability.

END OF TERMS AND CONDITIONS

APPENDIX: How to apply the Apache License to your work.

   To apply the Apache License to your work, attach the following
   boilerplate notice, with the fields enclosed by brackets "[]"
   replaced with your own identifying information. (Don't include
   the brackets!)  The text should be enclosed in the appropriate
   comment syntax for the file format. We also recommend that a
   file or class name and description of purpose be included on the
   same "printed page" as the copyright notice for easier
   identification within third-party archives.

Copyright [yyyy] [name of copyright owner]

Licensed under the Apache License, Version 2.0 (the "License");
you may not use this file except in compliance with the License.
You may obtain a copy of the License at

	http://www.apache.org/licenses/LICENSE-2.0

Unless required by applicable law or agreed to in writing, software
distributed under the License is distributed on an "AS IS" BASIS,
WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
See the License for the specific language governing permissions and
limitations under the License.
*/
extern crate alloc;
extern crate self as wit_bindgen;
pub mod rt {
use core::alloc::Layout;
use core::ptr::{self,NonNull};
/// Cleanup helper used to deallocate blocks of canonical ABI data from
/// lowerings.
pub struct Cleanup {
    ptr: NonNull<u8>,
    layout: Layout,
}

// Usage of the returned pointer is always unsafe and must abide by these
// conventions, but this structure itself has no inherent reason to not be
// send/sync.
unsafe impl Send for Cleanup {}
unsafe impl Sync for Cleanup {}

impl Cleanup {
    /// Allocates a chunk of memory with `layout` and returns an object to clean
    /// it up.
    ///
    /// Always returns a pointer which is null if `layout` has size zero. The
    /// optional cleanup returned will be present if `layout` has a non-zero
    /// size. When dropped `Cleanup` will deallocate the pointer returned.
    pub fn new(layout: Layout) -> (*mut u8, Option<Cleanup>) {
        use alloc::alloc;

        if layout.size() == 0 {
            return (ptr::null_mut(), None);
        }
        let ptr = unsafe { alloc::alloc(layout) };
        let ptr = match NonNull::new(ptr) {
            Some(ptr) => ptr,
            None => alloc::handle_alloc_error(layout),
        };
        (ptr.as_ptr(), Some(Cleanup { ptr, layout }))
    }

    /// Discards this cleanup to leak its memory or intentionally transfer
    /// ownership to some other location.
    pub fn forget(self) {
        core::mem::forget(self);
    }
}

impl Drop for Cleanup {
    fn drop(&mut self) {
        unsafe {
            for i in 0..self.layout.size() {
                *self.ptr.add(i).as_ptr() = 0xff;
            }
            alloc::alloc::dealloc(self.ptr.as_ptr(), self.layout);
        }
    }
}

}
// Generated by `wit-bindgen` 0.62.0. DO NOT EDIT!
// Options used:
//   * generate_unused_types
//   * disable_custom_section_link_helpers
#[allow(dead_code, clippy::all)]
pub mod wasmc {
  pub mod crypto {
    /// Import-free byte-oriented cryptographic primitives. Every key, nonce,
    /// salt and random value is supplied explicitly by the caller; this Lib has no
    /// entropy, clock, file, network or key-storage authority.
    #[allow(dead_code, async_fn_in_trait, unused_imports, clippy::all)]
    pub mod primitives {
      
      use super::super::super::_rt;
      #[repr(u8)]
      #[derive(Clone, Copy, Eq, Ord, PartialEq, PartialOrd)]
      pub enum CryptoError {
        InputTooLarge,
        InvalidLength,
        InvalidKey,
        InvalidNonce,
        InvalidPrivateKey,
        InvalidPublicKey,
        InvalidSignature,
        AuthenticationFailed,
      }
      impl CryptoError{
        pub fn name(&self) -> &'static str {
          match self {
            CryptoError::InputTooLarge => "input-too-large",
            CryptoError::InvalidLength => "invalid-length",
            CryptoError::InvalidKey => "invalid-key",
            CryptoError::InvalidNonce => "invalid-nonce",
            CryptoError::InvalidPrivateKey => "invalid-private-key",
            CryptoError::InvalidPublicKey => "invalid-public-key",
            CryptoError::InvalidSignature => "invalid-signature",
            CryptoError::AuthenticationFailed => "authentication-failed",
          }
        }
        pub fn message(&self) -> &'static str {
          match self {
            CryptoError::InputTooLarge => "",
            CryptoError::InvalidLength => "",
            CryptoError::InvalidKey => "",
            CryptoError::InvalidNonce => "",
            CryptoError::InvalidPrivateKey => "",
            CryptoError::InvalidPublicKey => "",
            CryptoError::InvalidSignature => "",
            CryptoError::AuthenticationFailed => "",
          }
        }
      }
      impl ::core::fmt::Debug for CryptoError{
        fn fmt(&self, f: &mut ::core::fmt::Formatter<'_>) -> ::core::fmt::Result {
          f.debug_struct("CryptoError")
          .field("code", &(*self as i32))
          .field("name", &self.name())
          .field("message", &self.message())
          .finish()
        }
      }
      impl ::core::fmt::Display for CryptoError{
        fn fmt(&self, f: &mut ::core::fmt::Formatter<'_>) -> ::core::fmt::Result {
          write!(f, "{} (error {})", self.name(), *self as i32)
        }
      }

      impl ::core::error::Error for CryptoError {}

      impl CryptoError{
        #[doc(hidden)]
        pub unsafe fn _lift(val: u8) -> CryptoError{
          if !cfg!(debug_assertions) {
            return unsafe { ::core::mem::transmute(val) };
          }

          match val {
            0 => CryptoError::InputTooLarge,
            1 => CryptoError::InvalidLength,
            2 => CryptoError::InvalidKey,
            3 => CryptoError::InvalidNonce,
            4 => CryptoError::InvalidPrivateKey,
            5 => CryptoError::InvalidPublicKey,
            6 => CryptoError::InvalidSignature,
            7 => CryptoError::AuthenticationFailed,

            _ => panic!("invalid enum discriminant"),
          }
        }
      }

      #[allow(unused_unsafe, clippy::all)]
      #[allow(async_fn_in_trait)]
      pub fn sha256(data: &[u8],) -> ::core::result::Result<_rt::Vec::<u8>,CryptoError>{
        unsafe {

          #[cfg_attr(target_pointer_width="64", repr(align(8)))]
          #[cfg_attr(target_pointer_width="32", repr(align(4)))]
          struct RetArea([::core::mem::MaybeUninit::<u8>; 3*::core::mem::size_of::<*const u8>()]);
          let mut ret_area = RetArea([::core::mem::MaybeUninit::uninit(); 3*::core::mem::size_of::<*const u8>()]);
          let vec0 = data;
          let ptr0 = vec0.as_ptr().cast::<u8>();
          let len0 = vec0.len();
          let ptr1 = ret_area.0.as_mut_ptr().cast::<u8>();
          #[cfg(target_arch = "wasm32")]
          
          unsafe extern "C" {
            #[link_name = "__wasmc_canonical_bridge_0"]
            fn wit_import2(_: *mut u8, _: usize, _: *mut u8, );
          }

          #[cfg(not(target_arch = "wasm32"))]
          unsafe extern "C" fn wit_import2(_: *mut u8, _: usize, _: *mut u8, ) { unreachable!() }
          wit_import2(ptr0.cast_mut(), len0, ptr1);
          let l3 = i32::from(*ptr1.add(0).cast::<u8>());
          let result8 = match l3 {
            0 => {
              let e = {
                let l4 = *ptr1.add(::core::mem::size_of::<*const u8>()).cast::<*mut u8>();
                let l5 = *ptr1.add(2*::core::mem::size_of::<*const u8>()).cast::<usize>();
                let len6 = l5;

                <_ as From<_rt::Vec<_>>>::from(_rt::Vec::from_raw_parts(l4.cast(), len6, len6))
              };
              Ok(e)
            }
            1 => {
              let e = {
                let l7 = i32::from(*ptr1.add(::core::mem::size_of::<*const u8>()).cast::<u8>());

                CryptoError::_lift(l7 as u8)
              };
              Err(e)
            }
            _ => _rt::invalid_enum_discriminant(),
          };
          result8
        }
      }
      #[allow(unused_unsafe, clippy::all)]
      #[allow(async_fn_in_trait)]
      pub fn sha384(data: &[u8],) -> ::core::result::Result<_rt::Vec::<u8>,CryptoError>{
        unsafe {

          #[cfg_attr(target_pointer_width="64", repr(align(8)))]
          #[cfg_attr(target_pointer_width="32", repr(align(4)))]
          struct RetArea([::core::mem::MaybeUninit::<u8>; 3*::core::mem::size_of::<*const u8>()]);
          let mut ret_area = RetArea([::core::mem::MaybeUninit::uninit(); 3*::core::mem::size_of::<*const u8>()]);
          let vec0 = data;
          let ptr0 = vec0.as_ptr().cast::<u8>();
          let len0 = vec0.len();
          let ptr1 = ret_area.0.as_mut_ptr().cast::<u8>();
          #[cfg(target_arch = "wasm32")]
          
          unsafe extern "C" {
            #[link_name = "__wasmc_canonical_bridge_1"]
            fn wit_import2(_: *mut u8, _: usize, _: *mut u8, );
          }

          #[cfg(not(target_arch = "wasm32"))]
          unsafe extern "C" fn wit_import2(_: *mut u8, _: usize, _: *mut u8, ) { unreachable!() }
          wit_import2(ptr0.cast_mut(), len0, ptr1);
          let l3 = i32::from(*ptr1.add(0).cast::<u8>());
          let result8 = match l3 {
            0 => {
              let e = {
                let l4 = *ptr1.add(::core::mem::size_of::<*const u8>()).cast::<*mut u8>();
                let l5 = *ptr1.add(2*::core::mem::size_of::<*const u8>()).cast::<usize>();
                let len6 = l5;

                <_ as From<_rt::Vec<_>>>::from(_rt::Vec::from_raw_parts(l4.cast(), len6, len6))
              };
              Ok(e)
            }
            1 => {
              let e = {
                let l7 = i32::from(*ptr1.add(::core::mem::size_of::<*const u8>()).cast::<u8>());

                CryptoError::_lift(l7 as u8)
              };
              Err(e)
            }
            _ => _rt::invalid_enum_discriminant(),
          };
          result8
        }
      }
      #[allow(unused_unsafe, clippy::all)]
      #[allow(async_fn_in_trait)]
      pub fn sha512(data: &[u8],) -> ::core::result::Result<_rt::Vec::<u8>,CryptoError>{
        unsafe {

          #[cfg_attr(target_pointer_width="64", repr(align(8)))]
          #[cfg_attr(target_pointer_width="32", repr(align(4)))]
          struct RetArea([::core::mem::MaybeUninit::<u8>; 3*::core::mem::size_of::<*const u8>()]);
          let mut ret_area = RetArea([::core::mem::MaybeUninit::uninit(); 3*::core::mem::size_of::<*const u8>()]);
          let vec0 = data;
          let ptr0 = vec0.as_ptr().cast::<u8>();
          let len0 = vec0.len();
          let ptr1 = ret_area.0.as_mut_ptr().cast::<u8>();
          #[cfg(target_arch = "wasm32")]
          
          unsafe extern "C" {
            #[link_name = "__wasmc_canonical_bridge_2"]
            fn wit_import2(_: *mut u8, _: usize, _: *mut u8, );
          }

          #[cfg(not(target_arch = "wasm32"))]
          unsafe extern "C" fn wit_import2(_: *mut u8, _: usize, _: *mut u8, ) { unreachable!() }
          wit_import2(ptr0.cast_mut(), len0, ptr1);
          let l3 = i32::from(*ptr1.add(0).cast::<u8>());
          let result8 = match l3 {
            0 => {
              let e = {
                let l4 = *ptr1.add(::core::mem::size_of::<*const u8>()).cast::<*mut u8>();
                let l5 = *ptr1.add(2*::core::mem::size_of::<*const u8>()).cast::<usize>();
                let len6 = l5;

                <_ as From<_rt::Vec<_>>>::from(_rt::Vec::from_raw_parts(l4.cast(), len6, len6))
              };
              Ok(e)
            }
            1 => {
              let e = {
                let l7 = i32::from(*ptr1.add(::core::mem::size_of::<*const u8>()).cast::<u8>());

                CryptoError::_lift(l7 as u8)
              };
              Err(e)
            }
            _ => _rt::invalid_enum_discriminant(),
          };
          result8
        }
      }
      #[allow(unused_unsafe, clippy::all)]
      #[allow(async_fn_in_trait)]
      pub fn hmac_sha256(key: &[u8],data: &[u8],) -> ::core::result::Result<_rt::Vec::<u8>,CryptoError>{
        unsafe {

          #[cfg_attr(target_pointer_width="64", repr(align(8)))]
          #[cfg_attr(target_pointer_width="32", repr(align(4)))]
          struct RetArea([::core::mem::MaybeUninit::<u8>; 3*::core::mem::size_of::<*const u8>()]);
          let mut ret_area = RetArea([::core::mem::MaybeUninit::uninit(); 3*::core::mem::size_of::<*const u8>()]);
          let vec0 = key;
          let ptr0 = vec0.as_ptr().cast::<u8>();
          let len0 = vec0.len();
          let vec1 = data;
          let ptr1 = vec1.as_ptr().cast::<u8>();
          let len1 = vec1.len();
          let ptr2 = ret_area.0.as_mut_ptr().cast::<u8>();
          #[cfg(target_arch = "wasm32")]
          
          unsafe extern "C" {
            #[link_name = "__wasmc_canonical_bridge_3"]
            fn wit_import3(_: *mut u8, _: usize, _: *mut u8, _: usize, _: *mut u8, );
          }

          #[cfg(not(target_arch = "wasm32"))]
          unsafe extern "C" fn wit_import3(_: *mut u8, _: usize, _: *mut u8, _: usize, _: *mut u8, ) { unreachable!() }
          wit_import3(ptr0.cast_mut(), len0, ptr1.cast_mut(), len1, ptr2);
          let l4 = i32::from(*ptr2.add(0).cast::<u8>());
          let result9 = match l4 {
            0 => {
              let e = {
                let l5 = *ptr2.add(::core::mem::size_of::<*const u8>()).cast::<*mut u8>();
                let l6 = *ptr2.add(2*::core::mem::size_of::<*const u8>()).cast::<usize>();
                let len7 = l6;

                <_ as From<_rt::Vec<_>>>::from(_rt::Vec::from_raw_parts(l5.cast(), len7, len7))
              };
              Ok(e)
            }
            1 => {
              let e = {
                let l8 = i32::from(*ptr2.add(::core::mem::size_of::<*const u8>()).cast::<u8>());

                CryptoError::_lift(l8 as u8)
              };
              Err(e)
            }
            _ => _rt::invalid_enum_discriminant(),
          };
          result9
        }
      }
      #[allow(unused_unsafe, clippy::all)]
      #[allow(async_fn_in_trait)]
      pub fn hmac_sha256_verify(key: &[u8],data: &[u8],tag: &[u8],) -> ::core::result::Result<bool,CryptoError>{
        unsafe {

          #[repr(align(1))]
          struct RetArea([::core::mem::MaybeUninit::<u8>; 2]);
          let mut ret_area = RetArea([::core::mem::MaybeUninit::uninit(); 2]);
          let vec0 = key;
          let ptr0 = vec0.as_ptr().cast::<u8>();
          let len0 = vec0.len();
          let vec1 = data;
          let ptr1 = vec1.as_ptr().cast::<u8>();
          let len1 = vec1.len();
          let vec2 = tag;
          let ptr2 = vec2.as_ptr().cast::<u8>();
          let len2 = vec2.len();
          let ptr3 = ret_area.0.as_mut_ptr().cast::<u8>();
          #[cfg(target_arch = "wasm32")]
          
          unsafe extern "C" {
            #[link_name = "__wasmc_canonical_bridge_4"]
            fn wit_import4(_: *mut u8, _: usize, _: *mut u8, _: usize, _: *mut u8, _: usize, _: *mut u8, );
          }

          #[cfg(not(target_arch = "wasm32"))]
          unsafe extern "C" fn wit_import4(_: *mut u8, _: usize, _: *mut u8, _: usize, _: *mut u8, _: usize, _: *mut u8, ) { unreachable!() }
          wit_import4(ptr0.cast_mut(), len0, ptr1.cast_mut(), len1, ptr2.cast_mut(), len2, ptr3);
          let l5 = i32::from(*ptr3.add(0).cast::<u8>());
          let result8 = match l5 {
            0 => {
              let e = {
                let l6 = i32::from(*ptr3.add(1).cast::<u8>());

                _rt::bool_lift(l6 as u8)
              };
              Ok(e)
            }
            1 => {
              let e = {
                let l7 = i32::from(*ptr3.add(1).cast::<u8>());

                CryptoError::_lift(l7 as u8)
              };
              Err(e)
            }
            _ => _rt::invalid_enum_discriminant(),
          };
          result8
        }
      }
      #[allow(unused_unsafe, clippy::all)]
      #[allow(async_fn_in_trait)]
      pub fn hkdf_sha256(salt: &[u8],ikm: &[u8],info: &[u8],length: u32,) -> ::core::result::Result<_rt::Vec::<u8>,CryptoError>{
        unsafe {

          #[cfg_attr(target_pointer_width="64", repr(align(8)))]
          #[cfg_attr(target_pointer_width="32", repr(align(4)))]
          struct RetArea([::core::mem::MaybeUninit::<u8>; 3*::core::mem::size_of::<*const u8>()]);
          let mut ret_area = RetArea([::core::mem::MaybeUninit::uninit(); 3*::core::mem::size_of::<*const u8>()]);
          let vec0 = salt;
          let ptr0 = vec0.as_ptr().cast::<u8>();
          let len0 = vec0.len();
          let vec1 = ikm;
          let ptr1 = vec1.as_ptr().cast::<u8>();
          let len1 = vec1.len();
          let vec2 = info;
          let ptr2 = vec2.as_ptr().cast::<u8>();
          let len2 = vec2.len();
          let ptr3 = ret_area.0.as_mut_ptr().cast::<u8>();
          #[cfg(target_arch = "wasm32")]
          
          unsafe extern "C" {
            #[link_name = "__wasmc_canonical_bridge_5"]
            fn wit_import4(_: *mut u8, _: usize, _: *mut u8, _: usize, _: *mut u8, _: usize, _: i32, _: *mut u8, );
          }

          #[cfg(not(target_arch = "wasm32"))]
          unsafe extern "C" fn wit_import4(_: *mut u8, _: usize, _: *mut u8, _: usize, _: *mut u8, _: usize, _: i32, _: *mut u8, ) { unreachable!() }
          wit_import4(ptr0.cast_mut(), len0, ptr1.cast_mut(), len1, ptr2.cast_mut(), len2, _rt::as_i32(&length), ptr3);
          let l5 = i32::from(*ptr3.add(0).cast::<u8>());
          let result10 = match l5 {
            0 => {
              let e = {
                let l6 = *ptr3.add(::core::mem::size_of::<*const u8>()).cast::<*mut u8>();
                let l7 = *ptr3.add(2*::core::mem::size_of::<*const u8>()).cast::<usize>();
                let len8 = l7;

                <_ as From<_rt::Vec<_>>>::from(_rt::Vec::from_raw_parts(l6.cast(), len8, len8))
              };
              Ok(e)
            }
            1 => {
              let e = {
                let l9 = i32::from(*ptr3.add(::core::mem::size_of::<*const u8>()).cast::<u8>());

                CryptoError::_lift(l9 as u8)
              };
              Err(e)
            }
            _ => _rt::invalid_enum_discriminant(),
          };
          result10
        }
      }
      #[allow(unused_unsafe, clippy::all)]
      #[allow(async_fn_in_trait)]
      pub fn hkdf_sha256_extract(salt: &[u8],ikm: &[u8],) -> ::core::result::Result<_rt::Vec::<u8>,CryptoError>{
        unsafe {

          #[cfg_attr(target_pointer_width="64", repr(align(8)))]
          #[cfg_attr(target_pointer_width="32", repr(align(4)))]
          struct RetArea([::core::mem::MaybeUninit::<u8>; 3*::core::mem::size_of::<*const u8>()]);
          let mut ret_area = RetArea([::core::mem::MaybeUninit::uninit(); 3*::core::mem::size_of::<*const u8>()]);
          let vec0 = salt;
          let ptr0 = vec0.as_ptr().cast::<u8>();
          let len0 = vec0.len();
          let vec1 = ikm;
          let ptr1 = vec1.as_ptr().cast::<u8>();
          let len1 = vec1.len();
          let ptr2 = ret_area.0.as_mut_ptr().cast::<u8>();
          #[cfg(target_arch = "wasm32")]
          
          unsafe extern "C" {
            #[link_name = "__wasmc_canonical_bridge_6"]
            fn wit_import3(_: *mut u8, _: usize, _: *mut u8, _: usize, _: *mut u8, );
          }

          #[cfg(not(target_arch = "wasm32"))]
          unsafe extern "C" fn wit_import3(_: *mut u8, _: usize, _: *mut u8, _: usize, _: *mut u8, ) { unreachable!() }
          wit_import3(ptr0.cast_mut(), len0, ptr1.cast_mut(), len1, ptr2);
          let l4 = i32::from(*ptr2.add(0).cast::<u8>());
          let result9 = match l4 {
            0 => {
              let e = {
                let l5 = *ptr2.add(::core::mem::size_of::<*const u8>()).cast::<*mut u8>();
                let l6 = *ptr2.add(2*::core::mem::size_of::<*const u8>()).cast::<usize>();
                let len7 = l6;

                <_ as From<_rt::Vec<_>>>::from(_rt::Vec::from_raw_parts(l5.cast(), len7, len7))
              };
              Ok(e)
            }
            1 => {
              let e = {
                let l8 = i32::from(*ptr2.add(::core::mem::size_of::<*const u8>()).cast::<u8>());

                CryptoError::_lift(l8 as u8)
              };
              Err(e)
            }
            _ => _rt::invalid_enum_discriminant(),
          };
          result9
        }
      }
      #[allow(unused_unsafe, clippy::all)]
      #[allow(async_fn_in_trait)]
      pub fn hkdf_sha256_expand(prk: &[u8],info: &[u8],length: u32,) -> ::core::result::Result<_rt::Vec::<u8>,CryptoError>{
        unsafe {

          #[cfg_attr(target_pointer_width="64", repr(align(8)))]
          #[cfg_attr(target_pointer_width="32", repr(align(4)))]
          struct RetArea([::core::mem::MaybeUninit::<u8>; 3*::core::mem::size_of::<*const u8>()]);
          let mut ret_area = RetArea([::core::mem::MaybeUninit::uninit(); 3*::core::mem::size_of::<*const u8>()]);
          let vec0 = prk;
          let ptr0 = vec0.as_ptr().cast::<u8>();
          let len0 = vec0.len();
          let vec1 = info;
          let ptr1 = vec1.as_ptr().cast::<u8>();
          let len1 = vec1.len();
          let ptr2 = ret_area.0.as_mut_ptr().cast::<u8>();
          #[cfg(target_arch = "wasm32")]
          
          unsafe extern "C" {
            #[link_name = "__wasmc_canonical_bridge_7"]
            fn wit_import3(_: *mut u8, _: usize, _: *mut u8, _: usize, _: i32, _: *mut u8, );
          }

          #[cfg(not(target_arch = "wasm32"))]
          unsafe extern "C" fn wit_import3(_: *mut u8, _: usize, _: *mut u8, _: usize, _: i32, _: *mut u8, ) { unreachable!() }
          wit_import3(ptr0.cast_mut(), len0, ptr1.cast_mut(), len1, _rt::as_i32(&length), ptr2);
          let l4 = i32::from(*ptr2.add(0).cast::<u8>());
          let result9 = match l4 {
            0 => {
              let e = {
                let l5 = *ptr2.add(::core::mem::size_of::<*const u8>()).cast::<*mut u8>();
                let l6 = *ptr2.add(2*::core::mem::size_of::<*const u8>()).cast::<usize>();
                let len7 = l6;

                <_ as From<_rt::Vec<_>>>::from(_rt::Vec::from_raw_parts(l5.cast(), len7, len7))
              };
              Ok(e)
            }
            1 => {
              let e = {
                let l8 = i32::from(*ptr2.add(::core::mem::size_of::<*const u8>()).cast::<u8>());

                CryptoError::_lift(l8 as u8)
              };
              Err(e)
            }
            _ => _rt::invalid_enum_discriminant(),
          };
          result9
        }
      }
      #[allow(unused_unsafe, clippy::all)]
      #[allow(async_fn_in_trait)]
      pub fn aes_gcm_encrypt(key: &[u8],nonce: &[u8],aad: &[u8],plaintext: &[u8],) -> ::core::result::Result<_rt::Vec::<u8>,CryptoError>{
        unsafe {

          #[cfg_attr(target_pointer_width="64", repr(align(8)))]
          #[cfg_attr(target_pointer_width="32", repr(align(4)))]
          struct RetArea([::core::mem::MaybeUninit::<u8>; 3*::core::mem::size_of::<*const u8>()]);
          let mut ret_area = RetArea([::core::mem::MaybeUninit::uninit(); 3*::core::mem::size_of::<*const u8>()]);
          let vec0 = key;
          let ptr0 = vec0.as_ptr().cast::<u8>();
          let len0 = vec0.len();
          let vec1 = nonce;
          let ptr1 = vec1.as_ptr().cast::<u8>();
          let len1 = vec1.len();
          let vec2 = aad;
          let ptr2 = vec2.as_ptr().cast::<u8>();
          let len2 = vec2.len();
          let vec3 = plaintext;
          let ptr3 = vec3.as_ptr().cast::<u8>();
          let len3 = vec3.len();
          let ptr4 = ret_area.0.as_mut_ptr().cast::<u8>();
          #[cfg(target_arch = "wasm32")]
          
          unsafe extern "C" {
            #[link_name = "__wasmc_canonical_bridge_8"]
            fn wit_import5(_: *mut u8, _: usize, _: *mut u8, _: usize, _: *mut u8, _: usize, _: *mut u8, _: usize, _: *mut u8, );
          }

          #[cfg(not(target_arch = "wasm32"))]
          unsafe extern "C" fn wit_import5(_: *mut u8, _: usize, _: *mut u8, _: usize, _: *mut u8, _: usize, _: *mut u8, _: usize, _: *mut u8, ) { unreachable!() }
          wit_import5(ptr0.cast_mut(), len0, ptr1.cast_mut(), len1, ptr2.cast_mut(), len2, ptr3.cast_mut(), len3, ptr4);
          let l6 = i32::from(*ptr4.add(0).cast::<u8>());
          let result11 = match l6 {
            0 => {
              let e = {
                let l7 = *ptr4.add(::core::mem::size_of::<*const u8>()).cast::<*mut u8>();
                let l8 = *ptr4.add(2*::core::mem::size_of::<*const u8>()).cast::<usize>();
                let len9 = l8;

                <_ as From<_rt::Vec<_>>>::from(_rt::Vec::from_raw_parts(l7.cast(), len9, len9))
              };
              Ok(e)
            }
            1 => {
              let e = {
                let l10 = i32::from(*ptr4.add(::core::mem::size_of::<*const u8>()).cast::<u8>());

                CryptoError::_lift(l10 as u8)
              };
              Err(e)
            }
            _ => _rt::invalid_enum_discriminant(),
          };
          result11
        }
      }
      #[allow(unused_unsafe, clippy::all)]
      #[allow(async_fn_in_trait)]
      pub fn aes_gcm_decrypt(key: &[u8],nonce: &[u8],aad: &[u8],sealed: &[u8],) -> ::core::result::Result<_rt::Vec::<u8>,CryptoError>{
        unsafe {

          #[cfg_attr(target_pointer_width="64", repr(align(8)))]
          #[cfg_attr(target_pointer_width="32", repr(align(4)))]
          struct RetArea([::core::mem::MaybeUninit::<u8>; 3*::core::mem::size_of::<*const u8>()]);
          let mut ret_area = RetArea([::core::mem::MaybeUninit::uninit(); 3*::core::mem::size_of::<*const u8>()]);
          let vec0 = key;
          let ptr0 = vec0.as_ptr().cast::<u8>();
          let len0 = vec0.len();
          let vec1 = nonce;
          let ptr1 = vec1.as_ptr().cast::<u8>();
          let len1 = vec1.len();
          let vec2 = aad;
          let ptr2 = vec2.as_ptr().cast::<u8>();
          let len2 = vec2.len();
          let vec3 = sealed;
          let ptr3 = vec3.as_ptr().cast::<u8>();
          let len3 = vec3.len();
          let ptr4 = ret_area.0.as_mut_ptr().cast::<u8>();
          #[cfg(target_arch = "wasm32")]
          
          unsafe extern "C" {
            #[link_name = "__wasmc_canonical_bridge_9"]
            fn wit_import5(_: *mut u8, _: usize, _: *mut u8, _: usize, _: *mut u8, _: usize, _: *mut u8, _: usize, _: *mut u8, );
          }

          #[cfg(not(target_arch = "wasm32"))]
          unsafe extern "C" fn wit_import5(_: *mut u8, _: usize, _: *mut u8, _: usize, _: *mut u8, _: usize, _: *mut u8, _: usize, _: *mut u8, ) { unreachable!() }
          wit_import5(ptr0.cast_mut(), len0, ptr1.cast_mut(), len1, ptr2.cast_mut(), len2, ptr3.cast_mut(), len3, ptr4);
          let l6 = i32::from(*ptr4.add(0).cast::<u8>());
          let result11 = match l6 {
            0 => {
              let e = {
                let l7 = *ptr4.add(::core::mem::size_of::<*const u8>()).cast::<*mut u8>();
                let l8 = *ptr4.add(2*::core::mem::size_of::<*const u8>()).cast::<usize>();
                let len9 = l8;

                <_ as From<_rt::Vec<_>>>::from(_rt::Vec::from_raw_parts(l7.cast(), len9, len9))
              };
              Ok(e)
            }
            1 => {
              let e = {
                let l10 = i32::from(*ptr4.add(::core::mem::size_of::<*const u8>()).cast::<u8>());

                CryptoError::_lift(l10 as u8)
              };
              Err(e)
            }
            _ => _rt::invalid_enum_discriminant(),
          };
          result11
        }
      }
      #[allow(unused_unsafe, clippy::all)]
      #[allow(async_fn_in_trait)]
      pub fn p256_public_key(private_key: &[u8],) -> ::core::result::Result<_rt::Vec::<u8>,CryptoError>{
        unsafe {

          #[cfg_attr(target_pointer_width="64", repr(align(8)))]
          #[cfg_attr(target_pointer_width="32", repr(align(4)))]
          struct RetArea([::core::mem::MaybeUninit::<u8>; 3*::core::mem::size_of::<*const u8>()]);
          let mut ret_area = RetArea([::core::mem::MaybeUninit::uninit(); 3*::core::mem::size_of::<*const u8>()]);
          let vec0 = private_key;
          let ptr0 = vec0.as_ptr().cast::<u8>();
          let len0 = vec0.len();
          let ptr1 = ret_area.0.as_mut_ptr().cast::<u8>();
          #[cfg(target_arch = "wasm32")]
          
          unsafe extern "C" {
            #[link_name = "__wasmc_canonical_bridge_10"]
            fn wit_import2(_: *mut u8, _: usize, _: *mut u8, );
          }

          #[cfg(not(target_arch = "wasm32"))]
          unsafe extern "C" fn wit_import2(_: *mut u8, _: usize, _: *mut u8, ) { unreachable!() }
          wit_import2(ptr0.cast_mut(), len0, ptr1);
          let l3 = i32::from(*ptr1.add(0).cast::<u8>());
          let result8 = match l3 {
            0 => {
              let e = {
                let l4 = *ptr1.add(::core::mem::size_of::<*const u8>()).cast::<*mut u8>();
                let l5 = *ptr1.add(2*::core::mem::size_of::<*const u8>()).cast::<usize>();
                let len6 = l5;

                <_ as From<_rt::Vec<_>>>::from(_rt::Vec::from_raw_parts(l4.cast(), len6, len6))
              };
              Ok(e)
            }
            1 => {
              let e = {
                let l7 = i32::from(*ptr1.add(::core::mem::size_of::<*const u8>()).cast::<u8>());

                CryptoError::_lift(l7 as u8)
              };
              Err(e)
            }
            _ => _rt::invalid_enum_discriminant(),
          };
          result8
        }
      }
      #[allow(unused_unsafe, clippy::all)]
      #[allow(async_fn_in_trait)]
      pub fn p256_ecdh(private_key: &[u8],peer_public_key: &[u8],) -> ::core::result::Result<_rt::Vec::<u8>,CryptoError>{
        unsafe {

          #[cfg_attr(target_pointer_width="64", repr(align(8)))]
          #[cfg_attr(target_pointer_width="32", repr(align(4)))]
          struct RetArea([::core::mem::MaybeUninit::<u8>; 3*::core::mem::size_of::<*const u8>()]);
          let mut ret_area = RetArea([::core::mem::MaybeUninit::uninit(); 3*::core::mem::size_of::<*const u8>()]);
          let vec0 = private_key;
          let ptr0 = vec0.as_ptr().cast::<u8>();
          let len0 = vec0.len();
          let vec1 = peer_public_key;
          let ptr1 = vec1.as_ptr().cast::<u8>();
          let len1 = vec1.len();
          let ptr2 = ret_area.0.as_mut_ptr().cast::<u8>();
          #[cfg(target_arch = "wasm32")]
          
          unsafe extern "C" {
            #[link_name = "__wasmc_canonical_bridge_11"]
            fn wit_import3(_: *mut u8, _: usize, _: *mut u8, _: usize, _: *mut u8, );
          }

          #[cfg(not(target_arch = "wasm32"))]
          unsafe extern "C" fn wit_import3(_: *mut u8, _: usize, _: *mut u8, _: usize, _: *mut u8, ) { unreachable!() }
          wit_import3(ptr0.cast_mut(), len0, ptr1.cast_mut(), len1, ptr2);
          let l4 = i32::from(*ptr2.add(0).cast::<u8>());
          let result9 = match l4 {
            0 => {
              let e = {
                let l5 = *ptr2.add(::core::mem::size_of::<*const u8>()).cast::<*mut u8>();
                let l6 = *ptr2.add(2*::core::mem::size_of::<*const u8>()).cast::<usize>();
                let len7 = l6;

                <_ as From<_rt::Vec<_>>>::from(_rt::Vec::from_raw_parts(l5.cast(), len7, len7))
              };
              Ok(e)
            }
            1 => {
              let e = {
                let l8 = i32::from(*ptr2.add(::core::mem::size_of::<*const u8>()).cast::<u8>());

                CryptoError::_lift(l8 as u8)
              };
              Err(e)
            }
            _ => _rt::invalid_enum_discriminant(),
          };
          result9
        }
      }
      #[allow(unused_unsafe, clippy::all)]
      #[allow(async_fn_in_trait)]
      pub fn p256_ecdsa_sign(private_key: &[u8],message: &[u8],) -> ::core::result::Result<_rt::Vec::<u8>,CryptoError>{
        unsafe {

          #[cfg_attr(target_pointer_width="64", repr(align(8)))]
          #[cfg_attr(target_pointer_width="32", repr(align(4)))]
          struct RetArea([::core::mem::MaybeUninit::<u8>; 3*::core::mem::size_of::<*const u8>()]);
          let mut ret_area = RetArea([::core::mem::MaybeUninit::uninit(); 3*::core::mem::size_of::<*const u8>()]);
          let vec0 = private_key;
          let ptr0 = vec0.as_ptr().cast::<u8>();
          let len0 = vec0.len();
          let vec1 = message;
          let ptr1 = vec1.as_ptr().cast::<u8>();
          let len1 = vec1.len();
          let ptr2 = ret_area.0.as_mut_ptr().cast::<u8>();
          #[cfg(target_arch = "wasm32")]
          
          unsafe extern "C" {
            #[link_name = "__wasmc_canonical_bridge_12"]
            fn wit_import3(_: *mut u8, _: usize, _: *mut u8, _: usize, _: *mut u8, );
          }

          #[cfg(not(target_arch = "wasm32"))]
          unsafe extern "C" fn wit_import3(_: *mut u8, _: usize, _: *mut u8, _: usize, _: *mut u8, ) { unreachable!() }
          wit_import3(ptr0.cast_mut(), len0, ptr1.cast_mut(), len1, ptr2);
          let l4 = i32::from(*ptr2.add(0).cast::<u8>());
          let result9 = match l4 {
            0 => {
              let e = {
                let l5 = *ptr2.add(::core::mem::size_of::<*const u8>()).cast::<*mut u8>();
                let l6 = *ptr2.add(2*::core::mem::size_of::<*const u8>()).cast::<usize>();
                let len7 = l6;

                <_ as From<_rt::Vec<_>>>::from(_rt::Vec::from_raw_parts(l5.cast(), len7, len7))
              };
              Ok(e)
            }
            1 => {
              let e = {
                let l8 = i32::from(*ptr2.add(::core::mem::size_of::<*const u8>()).cast::<u8>());

                CryptoError::_lift(l8 as u8)
              };
              Err(e)
            }
            _ => _rt::invalid_enum_discriminant(),
          };
          result9
        }
      }
      #[allow(unused_unsafe, clippy::all)]
      #[allow(async_fn_in_trait)]
      pub fn p256_ecdsa_verify(public_key: &[u8],message: &[u8],signature: &[u8],) -> ::core::result::Result<bool,CryptoError>{
        unsafe {

          #[repr(align(1))]
          struct RetArea([::core::mem::MaybeUninit::<u8>; 2]);
          let mut ret_area = RetArea([::core::mem::MaybeUninit::uninit(); 2]);
          let vec0 = public_key;
          let ptr0 = vec0.as_ptr().cast::<u8>();
          let len0 = vec0.len();
          let vec1 = message;
          let ptr1 = vec1.as_ptr().cast::<u8>();
          let len1 = vec1.len();
          let vec2 = signature;
          let ptr2 = vec2.as_ptr().cast::<u8>();
          let len2 = vec2.len();
          let ptr3 = ret_area.0.as_mut_ptr().cast::<u8>();
          #[cfg(target_arch = "wasm32")]
          
          unsafe extern "C" {
            #[link_name = "__wasmc_canonical_bridge_13"]
            fn wit_import4(_: *mut u8, _: usize, _: *mut u8, _: usize, _: *mut u8, _: usize, _: *mut u8, );
          }

          #[cfg(not(target_arch = "wasm32"))]
          unsafe extern "C" fn wit_import4(_: *mut u8, _: usize, _: *mut u8, _: usize, _: *mut u8, _: usize, _: *mut u8, ) { unreachable!() }
          wit_import4(ptr0.cast_mut(), len0, ptr1.cast_mut(), len1, ptr2.cast_mut(), len2, ptr3);
          let l5 = i32::from(*ptr3.add(0).cast::<u8>());
          let result8 = match l5 {
            0 => {
              let e = {
                let l6 = i32::from(*ptr3.add(1).cast::<u8>());

                _rt::bool_lift(l6 as u8)
              };
              Ok(e)
            }
            1 => {
              let e = {
                let l7 = i32::from(*ptr3.add(1).cast::<u8>());

                CryptoError::_lift(l7 as u8)
              };
              Err(e)
            }
            _ => _rt::invalid_enum_discriminant(),
          };
          result8
        }
      }
      #[allow(unused_unsafe, clippy::all)]
      #[allow(async_fn_in_trait)]
      pub fn p256_signature_to_der(signature: &[u8],) -> ::core::result::Result<_rt::Vec::<u8>,CryptoError>{
        unsafe {

          #[cfg_attr(target_pointer_width="64", repr(align(8)))]
          #[cfg_attr(target_pointer_width="32", repr(align(4)))]
          struct RetArea([::core::mem::MaybeUninit::<u8>; 3*::core::mem::size_of::<*const u8>()]);
          let mut ret_area = RetArea([::core::mem::MaybeUninit::uninit(); 3*::core::mem::size_of::<*const u8>()]);
          let vec0 = signature;
          let ptr0 = vec0.as_ptr().cast::<u8>();
          let len0 = vec0.len();
          let ptr1 = ret_area.0.as_mut_ptr().cast::<u8>();
          #[cfg(target_arch = "wasm32")]
          
          unsafe extern "C" {
            #[link_name = "__wasmc_canonical_bridge_14"]
            fn wit_import2(_: *mut u8, _: usize, _: *mut u8, );
          }

          #[cfg(not(target_arch = "wasm32"))]
          unsafe extern "C" fn wit_import2(_: *mut u8, _: usize, _: *mut u8, ) { unreachable!() }
          wit_import2(ptr0.cast_mut(), len0, ptr1);
          let l3 = i32::from(*ptr1.add(0).cast::<u8>());
          let result8 = match l3 {
            0 => {
              let e = {
                let l4 = *ptr1.add(::core::mem::size_of::<*const u8>()).cast::<*mut u8>();
                let l5 = *ptr1.add(2*::core::mem::size_of::<*const u8>()).cast::<usize>();
                let len6 = l5;

                <_ as From<_rt::Vec<_>>>::from(_rt::Vec::from_raw_parts(l4.cast(), len6, len6))
              };
              Ok(e)
            }
            1 => {
              let e = {
                let l7 = i32::from(*ptr1.add(::core::mem::size_of::<*const u8>()).cast::<u8>());

                CryptoError::_lift(l7 as u8)
              };
              Err(e)
            }
            _ => _rt::invalid_enum_discriminant(),
          };
          result8
        }
      }
      #[allow(unused_unsafe, clippy::all)]
      #[allow(async_fn_in_trait)]
      pub fn p256_signature_from_der(der: &[u8],) -> ::core::result::Result<_rt::Vec::<u8>,CryptoError>{
        unsafe {

          #[cfg_attr(target_pointer_width="64", repr(align(8)))]
          #[cfg_attr(target_pointer_width="32", repr(align(4)))]
          struct RetArea([::core::mem::MaybeUninit::<u8>; 3*::core::mem::size_of::<*const u8>()]);
          let mut ret_area = RetArea([::core::mem::MaybeUninit::uninit(); 3*::core::mem::size_of::<*const u8>()]);
          let vec0 = der;
          let ptr0 = vec0.as_ptr().cast::<u8>();
          let len0 = vec0.len();
          let ptr1 = ret_area.0.as_mut_ptr().cast::<u8>();
          #[cfg(target_arch = "wasm32")]
          
          unsafe extern "C" {
            #[link_name = "__wasmc_canonical_bridge_15"]
            fn wit_import2(_: *mut u8, _: usize, _: *mut u8, );
          }

          #[cfg(not(target_arch = "wasm32"))]
          unsafe extern "C" fn wit_import2(_: *mut u8, _: usize, _: *mut u8, ) { unreachable!() }
          wit_import2(ptr0.cast_mut(), len0, ptr1);
          let l3 = i32::from(*ptr1.add(0).cast::<u8>());
          let result8 = match l3 {
            0 => {
              let e = {
                let l4 = *ptr1.add(::core::mem::size_of::<*const u8>()).cast::<*mut u8>();
                let l5 = *ptr1.add(2*::core::mem::size_of::<*const u8>()).cast::<usize>();
                let len6 = l5;

                <_ as From<_rt::Vec<_>>>::from(_rt::Vec::from_raw_parts(l4.cast(), len6, len6))
              };
              Ok(e)
            }
            1 => {
              let e = {
                let l7 = i32::from(*ptr1.add(::core::mem::size_of::<*const u8>()).cast::<u8>());

                CryptoError::_lift(l7 as u8)
              };
              Err(e)
            }
            _ => _rt::invalid_enum_discriminant(),
          };
          result8
        }
      }
      #[allow(unused_unsafe, clippy::all)]
      /// Ordinary WAsmC source forms. Current ordinary source can bind scalar
      /// result payloads but not owned list payloads, so each list-returning
      /// function has one -or form returning exactly the caller fallback on any
      /// error. The result forms above stay the complete-error API.
      #[allow(async_fn_in_trait)]
      pub fn sha256_or(data: &[u8],fallback: &[u8],) -> _rt::Vec::<u8>{
        unsafe {

          #[cfg_attr(target_pointer_width="64", repr(align(8)))]
          #[cfg_attr(target_pointer_width="32", repr(align(4)))]
          struct RetArea([::core::mem::MaybeUninit::<u8>; 2*::core::mem::size_of::<*const u8>()]);
          let mut ret_area = RetArea([::core::mem::MaybeUninit::uninit(); 2*::core::mem::size_of::<*const u8>()]);
          let vec0 = data;
          let ptr0 = vec0.as_ptr().cast::<u8>();
          let len0 = vec0.len();
          let vec1 = fallback;
          let ptr1 = vec1.as_ptr().cast::<u8>();
          let len1 = vec1.len();
          let ptr2 = ret_area.0.as_mut_ptr().cast::<u8>();
          #[cfg(target_arch = "wasm32")]
          
          unsafe extern "C" {
            #[link_name = "__wasmc_canonical_bridge_16"]
            fn wit_import3(_: *mut u8, _: usize, _: *mut u8, _: usize, _: *mut u8, );
          }

          #[cfg(not(target_arch = "wasm32"))]
          unsafe extern "C" fn wit_import3(_: *mut u8, _: usize, _: *mut u8, _: usize, _: *mut u8, ) { unreachable!() }
          wit_import3(ptr0.cast_mut(), len0, ptr1.cast_mut(), len1, ptr2);
          let l4 = *ptr2.add(0).cast::<*mut u8>();
          let l5 = *ptr2.add(::core::mem::size_of::<*const u8>()).cast::<usize>();
          let len6 = l5;
          let result7 = <_ as From<_rt::Vec<_>>>::from(_rt::Vec::from_raw_parts(l4.cast(), len6, len6));
          result7
        }
      }
      #[allow(unused_unsafe, clippy::all)]
      #[allow(async_fn_in_trait)]
      pub fn sha384_or(data: &[u8],fallback: &[u8],) -> _rt::Vec::<u8>{
        unsafe {

          #[cfg_attr(target_pointer_width="64", repr(align(8)))]
          #[cfg_attr(target_pointer_width="32", repr(align(4)))]
          struct RetArea([::core::mem::MaybeUninit::<u8>; 2*::core::mem::size_of::<*const u8>()]);
          let mut ret_area = RetArea([::core::mem::MaybeUninit::uninit(); 2*::core::mem::size_of::<*const u8>()]);
          let vec0 = data;
          let ptr0 = vec0.as_ptr().cast::<u8>();
          let len0 = vec0.len();
          let vec1 = fallback;
          let ptr1 = vec1.as_ptr().cast::<u8>();
          let len1 = vec1.len();
          let ptr2 = ret_area.0.as_mut_ptr().cast::<u8>();
          #[cfg(target_arch = "wasm32")]
          
          unsafe extern "C" {
            #[link_name = "__wasmc_canonical_bridge_17"]
            fn wit_import3(_: *mut u8, _: usize, _: *mut u8, _: usize, _: *mut u8, );
          }

          #[cfg(not(target_arch = "wasm32"))]
          unsafe extern "C" fn wit_import3(_: *mut u8, _: usize, _: *mut u8, _: usize, _: *mut u8, ) { unreachable!() }
          wit_import3(ptr0.cast_mut(), len0, ptr1.cast_mut(), len1, ptr2);
          let l4 = *ptr2.add(0).cast::<*mut u8>();
          let l5 = *ptr2.add(::core::mem::size_of::<*const u8>()).cast::<usize>();
          let len6 = l5;
          let result7 = <_ as From<_rt::Vec<_>>>::from(_rt::Vec::from_raw_parts(l4.cast(), len6, len6));
          result7
        }
      }
      #[allow(unused_unsafe, clippy::all)]
      #[allow(async_fn_in_trait)]
      pub fn sha512_or(data: &[u8],fallback: &[u8],) -> _rt::Vec::<u8>{
        unsafe {

          #[cfg_attr(target_pointer_width="64", repr(align(8)))]
          #[cfg_attr(target_pointer_width="32", repr(align(4)))]
          struct RetArea([::core::mem::MaybeUninit::<u8>; 2*::core::mem::size_of::<*const u8>()]);
          let mut ret_area = RetArea([::core::mem::MaybeUninit::uninit(); 2*::core::mem::size_of::<*const u8>()]);
          let vec0 = data;
          let ptr0 = vec0.as_ptr().cast::<u8>();
          let len0 = vec0.len();
          let vec1 = fallback;
          let ptr1 = vec1.as_ptr().cast::<u8>();
          let len1 = vec1.len();
          let ptr2 = ret_area.0.as_mut_ptr().cast::<u8>();
          #[cfg(target_arch = "wasm32")]
          
          unsafe extern "C" {
            #[link_name = "__wasmc_canonical_bridge_18"]
            fn wit_import3(_: *mut u8, _: usize, _: *mut u8, _: usize, _: *mut u8, );
          }

          #[cfg(not(target_arch = "wasm32"))]
          unsafe extern "C" fn wit_import3(_: *mut u8, _: usize, _: *mut u8, _: usize, _: *mut u8, ) { unreachable!() }
          wit_import3(ptr0.cast_mut(), len0, ptr1.cast_mut(), len1, ptr2);
          let l4 = *ptr2.add(0).cast::<*mut u8>();
          let l5 = *ptr2.add(::core::mem::size_of::<*const u8>()).cast::<usize>();
          let len6 = l5;
          let result7 = <_ as From<_rt::Vec<_>>>::from(_rt::Vec::from_raw_parts(l4.cast(), len6, len6));
          result7
        }
      }
      #[allow(unused_unsafe, clippy::all)]
      #[allow(async_fn_in_trait)]
      pub fn hmac_sha256_or(key: &[u8],data: &[u8],fallback: &[u8],) -> _rt::Vec::<u8>{
        unsafe {

          #[cfg_attr(target_pointer_width="64", repr(align(8)))]
          #[cfg_attr(target_pointer_width="32", repr(align(4)))]
          struct RetArea([::core::mem::MaybeUninit::<u8>; 2*::core::mem::size_of::<*const u8>()]);
          let mut ret_area = RetArea([::core::mem::MaybeUninit::uninit(); 2*::core::mem::size_of::<*const u8>()]);
          let vec0 = key;
          let ptr0 = vec0.as_ptr().cast::<u8>();
          let len0 = vec0.len();
          let vec1 = data;
          let ptr1 = vec1.as_ptr().cast::<u8>();
          let len1 = vec1.len();
          let vec2 = fallback;
          let ptr2 = vec2.as_ptr().cast::<u8>();
          let len2 = vec2.len();
          let ptr3 = ret_area.0.as_mut_ptr().cast::<u8>();
          #[cfg(target_arch = "wasm32")]
          
          unsafe extern "C" {
            #[link_name = "__wasmc_canonical_bridge_19"]
            fn wit_import4(_: *mut u8, _: usize, _: *mut u8, _: usize, _: *mut u8, _: usize, _: *mut u8, );
          }

          #[cfg(not(target_arch = "wasm32"))]
          unsafe extern "C" fn wit_import4(_: *mut u8, _: usize, _: *mut u8, _: usize, _: *mut u8, _: usize, _: *mut u8, ) { unreachable!() }
          wit_import4(ptr0.cast_mut(), len0, ptr1.cast_mut(), len1, ptr2.cast_mut(), len2, ptr3);
          let l5 = *ptr3.add(0).cast::<*mut u8>();
          let l6 = *ptr3.add(::core::mem::size_of::<*const u8>()).cast::<usize>();
          let len7 = l6;
          let result8 = <_ as From<_rt::Vec<_>>>::from(_rt::Vec::from_raw_parts(l5.cast(), len7, len7));
          result8
        }
      }
      #[allow(unused_unsafe, clippy::all)]
      #[allow(async_fn_in_trait)]
      pub fn hkdf_sha256_or(salt: &[u8],ikm: &[u8],info: &[u8],length: u32,fallback: &[u8],) -> _rt::Vec::<u8>{
        unsafe {

          #[cfg_attr(target_pointer_width="64", repr(align(8)))]
          #[cfg_attr(target_pointer_width="32", repr(align(4)))]
          struct RetArea([::core::mem::MaybeUninit::<u8>; 2*::core::mem::size_of::<*const u8>()]);
          let mut ret_area = RetArea([::core::mem::MaybeUninit::uninit(); 2*::core::mem::size_of::<*const u8>()]);
          let vec0 = salt;
          let ptr0 = vec0.as_ptr().cast::<u8>();
          let len0 = vec0.len();
          let vec1 = ikm;
          let ptr1 = vec1.as_ptr().cast::<u8>();
          let len1 = vec1.len();
          let vec2 = info;
          let ptr2 = vec2.as_ptr().cast::<u8>();
          let len2 = vec2.len();
          let vec3 = fallback;
          let ptr3 = vec3.as_ptr().cast::<u8>();
          let len3 = vec3.len();
          let ptr4 = ret_area.0.as_mut_ptr().cast::<u8>();
          #[cfg(target_arch = "wasm32")]
          
          unsafe extern "C" {
            #[link_name = "__wasmc_canonical_bridge_20"]
            fn wit_import5(_: *mut u8, _: usize, _: *mut u8, _: usize, _: *mut u8, _: usize, _: i32, _: *mut u8, _: usize, _: *mut u8, );
          }

          #[cfg(not(target_arch = "wasm32"))]
          unsafe extern "C" fn wit_import5(_: *mut u8, _: usize, _: *mut u8, _: usize, _: *mut u8, _: usize, _: i32, _: *mut u8, _: usize, _: *mut u8, ) { unreachable!() }
          wit_import5(ptr0.cast_mut(), len0, ptr1.cast_mut(), len1, ptr2.cast_mut(), len2, _rt::as_i32(&length), ptr3.cast_mut(), len3, ptr4);
          let l6 = *ptr4.add(0).cast::<*mut u8>();
          let l7 = *ptr4.add(::core::mem::size_of::<*const u8>()).cast::<usize>();
          let len8 = l7;
          let result9 = <_ as From<_rt::Vec<_>>>::from(_rt::Vec::from_raw_parts(l6.cast(), len8, len8));
          result9
        }
      }
      #[allow(unused_unsafe, clippy::all)]
      #[allow(async_fn_in_trait)]
      pub fn hkdf_sha256_extract_or(salt: &[u8],ikm: &[u8],fallback: &[u8],) -> _rt::Vec::<u8>{
        unsafe {

          #[cfg_attr(target_pointer_width="64", repr(align(8)))]
          #[cfg_attr(target_pointer_width="32", repr(align(4)))]
          struct RetArea([::core::mem::MaybeUninit::<u8>; 2*::core::mem::size_of::<*const u8>()]);
          let mut ret_area = RetArea([::core::mem::MaybeUninit::uninit(); 2*::core::mem::size_of::<*const u8>()]);
          let vec0 = salt;
          let ptr0 = vec0.as_ptr().cast::<u8>();
          let len0 = vec0.len();
          let vec1 = ikm;
          let ptr1 = vec1.as_ptr().cast::<u8>();
          let len1 = vec1.len();
          let vec2 = fallback;
          let ptr2 = vec2.as_ptr().cast::<u8>();
          let len2 = vec2.len();
          let ptr3 = ret_area.0.as_mut_ptr().cast::<u8>();
          #[cfg(target_arch = "wasm32")]
          
          unsafe extern "C" {
            #[link_name = "__wasmc_canonical_bridge_21"]
            fn wit_import4(_: *mut u8, _: usize, _: *mut u8, _: usize, _: *mut u8, _: usize, _: *mut u8, );
          }

          #[cfg(not(target_arch = "wasm32"))]
          unsafe extern "C" fn wit_import4(_: *mut u8, _: usize, _: *mut u8, _: usize, _: *mut u8, _: usize, _: *mut u8, ) { unreachable!() }
          wit_import4(ptr0.cast_mut(), len0, ptr1.cast_mut(), len1, ptr2.cast_mut(), len2, ptr3);
          let l5 = *ptr3.add(0).cast::<*mut u8>();
          let l6 = *ptr3.add(::core::mem::size_of::<*const u8>()).cast::<usize>();
          let len7 = l6;
          let result8 = <_ as From<_rt::Vec<_>>>::from(_rt::Vec::from_raw_parts(l5.cast(), len7, len7));
          result8
        }
      }
      #[allow(unused_unsafe, clippy::all)]
      #[allow(async_fn_in_trait)]
      pub fn hkdf_sha256_expand_or(prk: &[u8],info: &[u8],length: u32,fallback: &[u8],) -> _rt::Vec::<u8>{
        unsafe {

          #[cfg_attr(target_pointer_width="64", repr(align(8)))]
          #[cfg_attr(target_pointer_width="32", repr(align(4)))]
          struct RetArea([::core::mem::MaybeUninit::<u8>; 2*::core::mem::size_of::<*const u8>()]);
          let mut ret_area = RetArea([::core::mem::MaybeUninit::uninit(); 2*::core::mem::size_of::<*const u8>()]);
          let vec0 = prk;
          let ptr0 = vec0.as_ptr().cast::<u8>();
          let len0 = vec0.len();
          let vec1 = info;
          let ptr1 = vec1.as_ptr().cast::<u8>();
          let len1 = vec1.len();
          let vec2 = fallback;
          let ptr2 = vec2.as_ptr().cast::<u8>();
          let len2 = vec2.len();
          let ptr3 = ret_area.0.as_mut_ptr().cast::<u8>();
          #[cfg(target_arch = "wasm32")]
          
          unsafe extern "C" {
            #[link_name = "__wasmc_canonical_bridge_22"]
            fn wit_import4(_: *mut u8, _: usize, _: *mut u8, _: usize, _: i32, _: *mut u8, _: usize, _: *mut u8, );
          }

          #[cfg(not(target_arch = "wasm32"))]
          unsafe extern "C" fn wit_import4(_: *mut u8, _: usize, _: *mut u8, _: usize, _: i32, _: *mut u8, _: usize, _: *mut u8, ) { unreachable!() }
          wit_import4(ptr0.cast_mut(), len0, ptr1.cast_mut(), len1, _rt::as_i32(&length), ptr2.cast_mut(), len2, ptr3);
          let l5 = *ptr3.add(0).cast::<*mut u8>();
          let l6 = *ptr3.add(::core::mem::size_of::<*const u8>()).cast::<usize>();
          let len7 = l6;
          let result8 = <_ as From<_rt::Vec<_>>>::from(_rt::Vec::from_raw_parts(l5.cast(), len7, len7));
          result8
        }
      }
      #[allow(unused_unsafe, clippy::all)]
      #[allow(async_fn_in_trait)]
      pub fn aes_gcm_encrypt_or(key: &[u8],nonce: &[u8],aad: &[u8],plaintext: &[u8],fallback: &[u8],) -> _rt::Vec::<u8>{
        unsafe {

          #[cfg_attr(target_pointer_width="64", repr(align(8)))]
          #[cfg_attr(target_pointer_width="32", repr(align(4)))]
          struct RetArea([::core::mem::MaybeUninit::<u8>; 2*::core::mem::size_of::<*const u8>()]);
          let mut ret_area = RetArea([::core::mem::MaybeUninit::uninit(); 2*::core::mem::size_of::<*const u8>()]);
          let vec0 = key;
          let ptr0 = vec0.as_ptr().cast::<u8>();
          let len0 = vec0.len();
          let vec1 = nonce;
          let ptr1 = vec1.as_ptr().cast::<u8>();
          let len1 = vec1.len();
          let vec2 = aad;
          let ptr2 = vec2.as_ptr().cast::<u8>();
          let len2 = vec2.len();
          let vec3 = plaintext;
          let ptr3 = vec3.as_ptr().cast::<u8>();
          let len3 = vec3.len();
          let vec4 = fallback;
          let ptr4 = vec4.as_ptr().cast::<u8>();
          let len4 = vec4.len();
          let ptr5 = ret_area.0.as_mut_ptr().cast::<u8>();
          #[cfg(target_arch = "wasm32")]
          
          unsafe extern "C" {
            #[link_name = "__wasmc_canonical_bridge_23"]
            fn wit_import6(_: *mut u8, _: usize, _: *mut u8, _: usize, _: *mut u8, _: usize, _: *mut u8, _: usize, _: *mut u8, _: usize, _: *mut u8, );
          }

          #[cfg(not(target_arch = "wasm32"))]
          unsafe extern "C" fn wit_import6(_: *mut u8, _: usize, _: *mut u8, _: usize, _: *mut u8, _: usize, _: *mut u8, _: usize, _: *mut u8, _: usize, _: *mut u8, ) { unreachable!() }
          wit_import6(ptr0.cast_mut(), len0, ptr1.cast_mut(), len1, ptr2.cast_mut(), len2, ptr3.cast_mut(), len3, ptr4.cast_mut(), len4, ptr5);
          let l7 = *ptr5.add(0).cast::<*mut u8>();
          let l8 = *ptr5.add(::core::mem::size_of::<*const u8>()).cast::<usize>();
          let len9 = l8;
          let result10 = <_ as From<_rt::Vec<_>>>::from(_rt::Vec::from_raw_parts(l7.cast(), len9, len9));
          result10
        }
      }
      #[allow(unused_unsafe, clippy::all)]
      #[allow(async_fn_in_trait)]
      pub fn aes_gcm_decrypt_or(key: &[u8],nonce: &[u8],aad: &[u8],sealed: &[u8],fallback: &[u8],) -> _rt::Vec::<u8>{
        unsafe {

          #[cfg_attr(target_pointer_width="64", repr(align(8)))]
          #[cfg_attr(target_pointer_width="32", repr(align(4)))]
          struct RetArea([::core::mem::MaybeUninit::<u8>; 2*::core::mem::size_of::<*const u8>()]);
          let mut ret_area = RetArea([::core::mem::MaybeUninit::uninit(); 2*::core::mem::size_of::<*const u8>()]);
          let vec0 = key;
          let ptr0 = vec0.as_ptr().cast::<u8>();
          let len0 = vec0.len();
          let vec1 = nonce;
          let ptr1 = vec1.as_ptr().cast::<u8>();
          let len1 = vec1.len();
          let vec2 = aad;
          let ptr2 = vec2.as_ptr().cast::<u8>();
          let len2 = vec2.len();
          let vec3 = sealed;
          let ptr3 = vec3.as_ptr().cast::<u8>();
          let len3 = vec3.len();
          let vec4 = fallback;
          let ptr4 = vec4.as_ptr().cast::<u8>();
          let len4 = vec4.len();
          let ptr5 = ret_area.0.as_mut_ptr().cast::<u8>();
          #[cfg(target_arch = "wasm32")]
          
          unsafe extern "C" {
            #[link_name = "__wasmc_canonical_bridge_24"]
            fn wit_import6(_: *mut u8, _: usize, _: *mut u8, _: usize, _: *mut u8, _: usize, _: *mut u8, _: usize, _: *mut u8, _: usize, _: *mut u8, );
          }

          #[cfg(not(target_arch = "wasm32"))]
          unsafe extern "C" fn wit_import6(_: *mut u8, _: usize, _: *mut u8, _: usize, _: *mut u8, _: usize, _: *mut u8, _: usize, _: *mut u8, _: usize, _: *mut u8, ) { unreachable!() }
          wit_import6(ptr0.cast_mut(), len0, ptr1.cast_mut(), len1, ptr2.cast_mut(), len2, ptr3.cast_mut(), len3, ptr4.cast_mut(), len4, ptr5);
          let l7 = *ptr5.add(0).cast::<*mut u8>();
          let l8 = *ptr5.add(::core::mem::size_of::<*const u8>()).cast::<usize>();
          let len9 = l8;
          let result10 = <_ as From<_rt::Vec<_>>>::from(_rt::Vec::from_raw_parts(l7.cast(), len9, len9));
          result10
        }
      }
      #[allow(unused_unsafe, clippy::all)]
      #[allow(async_fn_in_trait)]
      pub fn p256_public_key_or(private_key: &[u8],fallback: &[u8],) -> _rt::Vec::<u8>{
        unsafe {

          #[cfg_attr(target_pointer_width="64", repr(align(8)))]
          #[cfg_attr(target_pointer_width="32", repr(align(4)))]
          struct RetArea([::core::mem::MaybeUninit::<u8>; 2*::core::mem::size_of::<*const u8>()]);
          let mut ret_area = RetArea([::core::mem::MaybeUninit::uninit(); 2*::core::mem::size_of::<*const u8>()]);
          let vec0 = private_key;
          let ptr0 = vec0.as_ptr().cast::<u8>();
          let len0 = vec0.len();
          let vec1 = fallback;
          let ptr1 = vec1.as_ptr().cast::<u8>();
          let len1 = vec1.len();
          let ptr2 = ret_area.0.as_mut_ptr().cast::<u8>();
          #[cfg(target_arch = "wasm32")]
          
          unsafe extern "C" {
            #[link_name = "__wasmc_canonical_bridge_25"]
            fn wit_import3(_: *mut u8, _: usize, _: *mut u8, _: usize, _: *mut u8, );
          }

          #[cfg(not(target_arch = "wasm32"))]
          unsafe extern "C" fn wit_import3(_: *mut u8, _: usize, _: *mut u8, _: usize, _: *mut u8, ) { unreachable!() }
          wit_import3(ptr0.cast_mut(), len0, ptr1.cast_mut(), len1, ptr2);
          let l4 = *ptr2.add(0).cast::<*mut u8>();
          let l5 = *ptr2.add(::core::mem::size_of::<*const u8>()).cast::<usize>();
          let len6 = l5;
          let result7 = <_ as From<_rt::Vec<_>>>::from(_rt::Vec::from_raw_parts(l4.cast(), len6, len6));
          result7
        }
      }
      #[allow(unused_unsafe, clippy::all)]
      #[allow(async_fn_in_trait)]
      pub fn p256_ecdh_or(private_key: &[u8],peer_public_key: &[u8],fallback: &[u8],) -> _rt::Vec::<u8>{
        unsafe {

          #[cfg_attr(target_pointer_width="64", repr(align(8)))]
          #[cfg_attr(target_pointer_width="32", repr(align(4)))]
          struct RetArea([::core::mem::MaybeUninit::<u8>; 2*::core::mem::size_of::<*const u8>()]);
          let mut ret_area = RetArea([::core::mem::MaybeUninit::uninit(); 2*::core::mem::size_of::<*const u8>()]);
          let vec0 = private_key;
          let ptr0 = vec0.as_ptr().cast::<u8>();
          let len0 = vec0.len();
          let vec1 = peer_public_key;
          let ptr1 = vec1.as_ptr().cast::<u8>();
          let len1 = vec1.len();
          let vec2 = fallback;
          let ptr2 = vec2.as_ptr().cast::<u8>();
          let len2 = vec2.len();
          let ptr3 = ret_area.0.as_mut_ptr().cast::<u8>();
          #[cfg(target_arch = "wasm32")]
          
          unsafe extern "C" {
            #[link_name = "__wasmc_canonical_bridge_26"]
            fn wit_import4(_: *mut u8, _: usize, _: *mut u8, _: usize, _: *mut u8, _: usize, _: *mut u8, );
          }

          #[cfg(not(target_arch = "wasm32"))]
          unsafe extern "C" fn wit_import4(_: *mut u8, _: usize, _: *mut u8, _: usize, _: *mut u8, _: usize, _: *mut u8, ) { unreachable!() }
          wit_import4(ptr0.cast_mut(), len0, ptr1.cast_mut(), len1, ptr2.cast_mut(), len2, ptr3);
          let l5 = *ptr3.add(0).cast::<*mut u8>();
          let l6 = *ptr3.add(::core::mem::size_of::<*const u8>()).cast::<usize>();
          let len7 = l6;
          let result8 = <_ as From<_rt::Vec<_>>>::from(_rt::Vec::from_raw_parts(l5.cast(), len7, len7));
          result8
        }
      }
      #[allow(unused_unsafe, clippy::all)]
      #[allow(async_fn_in_trait)]
      pub fn p256_ecdsa_sign_or(private_key: &[u8],message: &[u8],fallback: &[u8],) -> _rt::Vec::<u8>{
        unsafe {

          #[cfg_attr(target_pointer_width="64", repr(align(8)))]
          #[cfg_attr(target_pointer_width="32", repr(align(4)))]
          struct RetArea([::core::mem::MaybeUninit::<u8>; 2*::core::mem::size_of::<*const u8>()]);
          let mut ret_area = RetArea([::core::mem::MaybeUninit::uninit(); 2*::core::mem::size_of::<*const u8>()]);
          let vec0 = private_key;
          let ptr0 = vec0.as_ptr().cast::<u8>();
          let len0 = vec0.len();
          let vec1 = message;
          let ptr1 = vec1.as_ptr().cast::<u8>();
          let len1 = vec1.len();
          let vec2 = fallback;
          let ptr2 = vec2.as_ptr().cast::<u8>();
          let len2 = vec2.len();
          let ptr3 = ret_area.0.as_mut_ptr().cast::<u8>();
          #[cfg(target_arch = "wasm32")]
          
          unsafe extern "C" {
            #[link_name = "__wasmc_canonical_bridge_27"]
            fn wit_import4(_: *mut u8, _: usize, _: *mut u8, _: usize, _: *mut u8, _: usize, _: *mut u8, );
          }

          #[cfg(not(target_arch = "wasm32"))]
          unsafe extern "C" fn wit_import4(_: *mut u8, _: usize, _: *mut u8, _: usize, _: *mut u8, _: usize, _: *mut u8, ) { unreachable!() }
          wit_import4(ptr0.cast_mut(), len0, ptr1.cast_mut(), len1, ptr2.cast_mut(), len2, ptr3);
          let l5 = *ptr3.add(0).cast::<*mut u8>();
          let l6 = *ptr3.add(::core::mem::size_of::<*const u8>()).cast::<usize>();
          let len7 = l6;
          let result8 = <_ as From<_rt::Vec<_>>>::from(_rt::Vec::from_raw_parts(l5.cast(), len7, len7));
          result8
        }
      }
      #[allow(unused_unsafe, clippy::all)]
      #[allow(async_fn_in_trait)]
      pub fn p256_signature_to_der_or(signature: &[u8],fallback: &[u8],) -> _rt::Vec::<u8>{
        unsafe {

          #[cfg_attr(target_pointer_width="64", repr(align(8)))]
          #[cfg_attr(target_pointer_width="32", repr(align(4)))]
          struct RetArea([::core::mem::MaybeUninit::<u8>; 2*::core::mem::size_of::<*const u8>()]);
          let mut ret_area = RetArea([::core::mem::MaybeUninit::uninit(); 2*::core::mem::size_of::<*const u8>()]);
          let vec0 = signature;
          let ptr0 = vec0.as_ptr().cast::<u8>();
          let len0 = vec0.len();
          let vec1 = fallback;
          let ptr1 = vec1.as_ptr().cast::<u8>();
          let len1 = vec1.len();
          let ptr2 = ret_area.0.as_mut_ptr().cast::<u8>();
          #[cfg(target_arch = "wasm32")]
          
          unsafe extern "C" {
            #[link_name = "__wasmc_canonical_bridge_28"]
            fn wit_import3(_: *mut u8, _: usize, _: *mut u8, _: usize, _: *mut u8, );
          }

          #[cfg(not(target_arch = "wasm32"))]
          unsafe extern "C" fn wit_import3(_: *mut u8, _: usize, _: *mut u8, _: usize, _: *mut u8, ) { unreachable!() }
          wit_import3(ptr0.cast_mut(), len0, ptr1.cast_mut(), len1, ptr2);
          let l4 = *ptr2.add(0).cast::<*mut u8>();
          let l5 = *ptr2.add(::core::mem::size_of::<*const u8>()).cast::<usize>();
          let len6 = l5;
          let result7 = <_ as From<_rt::Vec<_>>>::from(_rt::Vec::from_raw_parts(l4.cast(), len6, len6));
          result7
        }
      }
      #[allow(unused_unsafe, clippy::all)]
      #[allow(async_fn_in_trait)]
      pub fn p256_signature_from_der_or(der: &[u8],fallback: &[u8],) -> _rt::Vec::<u8>{
        unsafe {

          #[cfg_attr(target_pointer_width="64", repr(align(8)))]
          #[cfg_attr(target_pointer_width="32", repr(align(4)))]
          struct RetArea([::core::mem::MaybeUninit::<u8>; 2*::core::mem::size_of::<*const u8>()]);
          let mut ret_area = RetArea([::core::mem::MaybeUninit::uninit(); 2*::core::mem::size_of::<*const u8>()]);
          let vec0 = der;
          let ptr0 = vec0.as_ptr().cast::<u8>();
          let len0 = vec0.len();
          let vec1 = fallback;
          let ptr1 = vec1.as_ptr().cast::<u8>();
          let len1 = vec1.len();
          let ptr2 = ret_area.0.as_mut_ptr().cast::<u8>();
          #[cfg(target_arch = "wasm32")]
          
          unsafe extern "C" {
            #[link_name = "__wasmc_canonical_bridge_29"]
            fn wit_import3(_: *mut u8, _: usize, _: *mut u8, _: usize, _: *mut u8, );
          }

          #[cfg(not(target_arch = "wasm32"))]
          unsafe extern "C" fn wit_import3(_: *mut u8, _: usize, _: *mut u8, _: usize, _: *mut u8, ) { unreachable!() }
          wit_import3(ptr0.cast_mut(), len0, ptr1.cast_mut(), len1, ptr2);
          let l4 = *ptr2.add(0).cast::<*mut u8>();
          let l5 = *ptr2.add(::core::mem::size_of::<*const u8>()).cast::<usize>();
          let len6 = l5;
          let result7 = <_ as From<_rt::Vec<_>>>::from(_rt::Vec::from_raw_parts(l4.cast(), len6, len6));
          result7
        }
      }
      #[allow(unused_unsafe, clippy::all)]
      /// Ok(false) means a well-formed key, nonce and tag that do not authenticate.
      #[allow(async_fn_in_trait)]
      pub fn aes_gcm_authenticate(key: &[u8],nonce: &[u8],aad: &[u8],sealed: &[u8],) -> ::core::result::Result<bool,CryptoError>{
        unsafe {

          #[repr(align(1))]
          struct RetArea([::core::mem::MaybeUninit::<u8>; 2]);
          let mut ret_area = RetArea([::core::mem::MaybeUninit::uninit(); 2]);
          let vec0 = key;
          let ptr0 = vec0.as_ptr().cast::<u8>();
          let len0 = vec0.len();
          let vec1 = nonce;
          let ptr1 = vec1.as_ptr().cast::<u8>();
          let len1 = vec1.len();
          let vec2 = aad;
          let ptr2 = vec2.as_ptr().cast::<u8>();
          let len2 = vec2.len();
          let vec3 = sealed;
          let ptr3 = vec3.as_ptr().cast::<u8>();
          let len3 = vec3.len();
          let ptr4 = ret_area.0.as_mut_ptr().cast::<u8>();
          #[cfg(target_arch = "wasm32")]
          
          unsafe extern "C" {
            #[link_name = "__wasmc_canonical_bridge_30"]
            fn wit_import5(_: *mut u8, _: usize, _: *mut u8, _: usize, _: *mut u8, _: usize, _: *mut u8, _: usize, _: *mut u8, );
          }

          #[cfg(not(target_arch = "wasm32"))]
          unsafe extern "C" fn wit_import5(_: *mut u8, _: usize, _: *mut u8, _: usize, _: *mut u8, _: usize, _: *mut u8, _: usize, _: *mut u8, ) { unreachable!() }
          wit_import5(ptr0.cast_mut(), len0, ptr1.cast_mut(), len1, ptr2.cast_mut(), len2, ptr3.cast_mut(), len3, ptr4);
          let l6 = i32::from(*ptr4.add(0).cast::<u8>());
          let result9 = match l6 {
            0 => {
              let e = {
                let l7 = i32::from(*ptr4.add(1).cast::<u8>());

                _rt::bool_lift(l7 as u8)
              };
              Ok(e)
            }
            1 => {
              let e = {
                let l8 = i32::from(*ptr4.add(1).cast::<u8>());

                CryptoError::_lift(l8 as u8)
              };
              Err(e)
            }
            _ => _rt::invalid_enum_discriminant(),
          };
          result9
        }
      }
      #[allow(unused_unsafe, clippy::all)]
      /// Byte helpers for ordinary source, which has no slicing or concatenation.
      #[allow(async_fn_in_trait)]
      pub fn bytes_concat(first: &[u8],second: &[u8],) -> _rt::Vec::<u8>{
        unsafe {

          #[cfg_attr(target_pointer_width="64", repr(align(8)))]
          #[cfg_attr(target_pointer_width="32", repr(align(4)))]
          struct RetArea([::core::mem::MaybeUninit::<u8>; 2*::core::mem::size_of::<*const u8>()]);
          let mut ret_area = RetArea([::core::mem::MaybeUninit::uninit(); 2*::core::mem::size_of::<*const u8>()]);
          let vec0 = first;
          let ptr0 = vec0.as_ptr().cast::<u8>();
          let len0 = vec0.len();
          let vec1 = second;
          let ptr1 = vec1.as_ptr().cast::<u8>();
          let len1 = vec1.len();
          let ptr2 = ret_area.0.as_mut_ptr().cast::<u8>();
          #[cfg(target_arch = "wasm32")]
          
          unsafe extern "C" {
            #[link_name = "__wasmc_canonical_bridge_31"]
            fn wit_import3(_: *mut u8, _: usize, _: *mut u8, _: usize, _: *mut u8, );
          }

          #[cfg(not(target_arch = "wasm32"))]
          unsafe extern "C" fn wit_import3(_: *mut u8, _: usize, _: *mut u8, _: usize, _: *mut u8, ) { unreachable!() }
          wit_import3(ptr0.cast_mut(), len0, ptr1.cast_mut(), len1, ptr2);
          let l4 = *ptr2.add(0).cast::<*mut u8>();
          let l5 = *ptr2.add(::core::mem::size_of::<*const u8>()).cast::<usize>();
          let len6 = l5;
          let result7 = <_ as From<_rt::Vec<_>>>::from(_rt::Vec::from_raw_parts(l4.cast(), len6, len6));
          result7
        }
      }
      #[allow(unused_unsafe, clippy::all)]
      #[allow(async_fn_in_trait)]
      pub fn bytes_slice_or(data: &[u8],start: u32,end: u32,fallback: &[u8],) -> _rt::Vec::<u8>{
        unsafe {

          #[cfg_attr(target_pointer_width="64", repr(align(8)))]
          #[cfg_attr(target_pointer_width="32", repr(align(4)))]
          struct RetArea([::core::mem::MaybeUninit::<u8>; 2*::core::mem::size_of::<*const u8>()]);
          let mut ret_area = RetArea([::core::mem::MaybeUninit::uninit(); 2*::core::mem::size_of::<*const u8>()]);
          let vec0 = data;
          let ptr0 = vec0.as_ptr().cast::<u8>();
          let len0 = vec0.len();
          let vec1 = fallback;
          let ptr1 = vec1.as_ptr().cast::<u8>();
          let len1 = vec1.len();
          let ptr2 = ret_area.0.as_mut_ptr().cast::<u8>();
          #[cfg(target_arch = "wasm32")]
          
          unsafe extern "C" {
            #[link_name = "__wasmc_canonical_bridge_32"]
            fn wit_import3(_: *mut u8, _: usize, _: i32, _: i32, _: *mut u8, _: usize, _: *mut u8, );
          }

          #[cfg(not(target_arch = "wasm32"))]
          unsafe extern "C" fn wit_import3(_: *mut u8, _: usize, _: i32, _: i32, _: *mut u8, _: usize, _: *mut u8, ) { unreachable!() }
          wit_import3(ptr0.cast_mut(), len0, _rt::as_i32(&start), _rt::as_i32(&end), ptr1.cast_mut(), len1, ptr2);
          let l4 = *ptr2.add(0).cast::<*mut u8>();
          let l5 = *ptr2.add(::core::mem::size_of::<*const u8>()).cast::<usize>();
          let len6 = l5;
          let result7 = <_ as From<_rt::Vec<_>>>::from(_rt::Vec::from_raw_parts(l4.cast(), len6, len6));
          result7
        }
      }
      #[allow(unused_unsafe, clippy::all)]
      #[allow(async_fn_in_trait)]
      pub fn bytes_equal(first: &[u8],second: &[u8],) -> bool{
        unsafe {
          let vec0 = first;
          let ptr0 = vec0.as_ptr().cast::<u8>();
          let len0 = vec0.len();
          let vec1 = second;
          let ptr1 = vec1.as_ptr().cast::<u8>();
          let len1 = vec1.len();

          #[cfg(target_arch = "wasm32")]
          
          unsafe extern "C" {
            #[link_name = "__wasmc_canonical_bridge_33"]
            fn wit_import2(_: *mut u8, _: usize, _: *mut u8, _: usize, ) -> i32;
          }

          #[cfg(not(target_arch = "wasm32"))]
          unsafe extern "C" fn wit_import2(_: *mut u8, _: usize, _: *mut u8, _: usize, ) -> i32 { unreachable!() }
          let ret = wit_import2(ptr0.cast_mut(), len0, ptr1.cast_mut(), len1);
          _rt::bool_lift(ret as u8)
        }
      }
      #[allow(unused_unsafe, clippy::all)]
      /// Length-prefixed frames carry several byte inputs or outputs in one list:
      /// each field is a 4-byte big-endian length followed by that many bytes.
      #[allow(async_fn_in_trait)]
      pub fn frame_field_or(frame: &[u8],index: u32,fallback: &[u8],) -> _rt::Vec::<u8>{
        unsafe {

          #[cfg_attr(target_pointer_width="64", repr(align(8)))]
          #[cfg_attr(target_pointer_width="32", repr(align(4)))]
          struct RetArea([::core::mem::MaybeUninit::<u8>; 2*::core::mem::size_of::<*const u8>()]);
          let mut ret_area = RetArea([::core::mem::MaybeUninit::uninit(); 2*::core::mem::size_of::<*const u8>()]);
          let vec0 = frame;
          let ptr0 = vec0.as_ptr().cast::<u8>();
          let len0 = vec0.len();
          let vec1 = fallback;
          let ptr1 = vec1.as_ptr().cast::<u8>();
          let len1 = vec1.len();
          let ptr2 = ret_area.0.as_mut_ptr().cast::<u8>();
          #[cfg(target_arch = "wasm32")]
          
          unsafe extern "C" {
            #[link_name = "__wasmc_canonical_bridge_34"]
            fn wit_import3(_: *mut u8, _: usize, _: i32, _: *mut u8, _: usize, _: *mut u8, );
          }

          #[cfg(not(target_arch = "wasm32"))]
          unsafe extern "C" fn wit_import3(_: *mut u8, _: usize, _: i32, _: *mut u8, _: usize, _: *mut u8, ) { unreachable!() }
          wit_import3(ptr0.cast_mut(), len0, _rt::as_i32(&index), ptr1.cast_mut(), len1, ptr2);
          let l4 = *ptr2.add(0).cast::<*mut u8>();
          let l5 = *ptr2.add(::core::mem::size_of::<*const u8>()).cast::<usize>();
          let len6 = l5;
          let result7 = <_ as From<_rt::Vec<_>>>::from(_rt::Vec::from_raw_parts(l4.cast(), len6, len6));
          result7
        }
      }
      #[allow(unused_unsafe, clippy::all)]
      #[allow(async_fn_in_trait)]
      pub fn frame_u32_or(frame: &[u8],index: u32,fallback: u32,) -> u32{
        unsafe {
          let vec0 = frame;
          let ptr0 = vec0.as_ptr().cast::<u8>();
          let len0 = vec0.len();

          #[cfg(target_arch = "wasm32")]
          
          unsafe extern "C" {
            #[link_name = "__wasmc_canonical_bridge_35"]
            fn wit_import1(_: *mut u8, _: usize, _: i32, _: i32, ) -> i32;
          }

          #[cfg(not(target_arch = "wasm32"))]
          unsafe extern "C" fn wit_import1(_: *mut u8, _: usize, _: i32, _: i32, ) -> i32 { unreachable!() }
          let ret = wit_import1(ptr0.cast_mut(), len0, _rt::as_i32(&index), _rt::as_i32(&fallback));
          ret as u32
        }
      }
      #[allow(unused_unsafe, clippy::all)]
      #[allow(async_fn_in_trait)]
      pub fn frame_append(frame: &[u8],field: &[u8],) -> _rt::Vec::<u8>{
        unsafe {

          #[cfg_attr(target_pointer_width="64", repr(align(8)))]
          #[cfg_attr(target_pointer_width="32", repr(align(4)))]
          struct RetArea([::core::mem::MaybeUninit::<u8>; 2*::core::mem::size_of::<*const u8>()]);
          let mut ret_area = RetArea([::core::mem::MaybeUninit::uninit(); 2*::core::mem::size_of::<*const u8>()]);
          let vec0 = frame;
          let ptr0 = vec0.as_ptr().cast::<u8>();
          let len0 = vec0.len();
          let vec1 = field;
          let ptr1 = vec1.as_ptr().cast::<u8>();
          let len1 = vec1.len();
          let ptr2 = ret_area.0.as_mut_ptr().cast::<u8>();
          #[cfg(target_arch = "wasm32")]
          
          unsafe extern "C" {
            #[link_name = "__wasmc_canonical_bridge_36"]
            fn wit_import3(_: *mut u8, _: usize, _: *mut u8, _: usize, _: *mut u8, );
          }

          #[cfg(not(target_arch = "wasm32"))]
          unsafe extern "C" fn wit_import3(_: *mut u8, _: usize, _: *mut u8, _: usize, _: *mut u8, ) { unreachable!() }
          wit_import3(ptr0.cast_mut(), len0, ptr1.cast_mut(), len1, ptr2);
          let l4 = *ptr2.add(0).cast::<*mut u8>();
          let l5 = *ptr2.add(::core::mem::size_of::<*const u8>()).cast::<usize>();
          let len6 = l5;
          let result7 = <_ as From<_rt::Vec<_>>>::from(_rt::Vec::from_raw_parts(l4.cast(), len6, len6));
          result7
        }
      }

    }

  }
}
mod _rt {
  #![allow(dead_code, unused_imports, clippy::all)]
  pub use alloc_crate::vec::Vec;
  pub unsafe fn invalid_enum_discriminant<T>() -> T {
    if cfg!(debug_assertions) {
      panic!("invalid enum discriminant")
    } else {
      unsafe { core::hint::unreachable_unchecked() }
    }
  }
  pub unsafe fn bool_lift(val: u8) -> bool {
    if cfg!(debug_assertions) {
      match val {
        0 => false,
        1 => true,
        _ => panic!("invalid bool discriminant"),
      }
    } else {
      val != 0
    }
  }
  
  pub fn as_i32<T: AsI32>(t: T) -> i32 {
    t.as_i32()
  }

  pub trait AsI32 {
    fn as_i32(self) -> i32;
  }

  impl<'a, T: Copy + AsI32> AsI32 for &'a T {
    fn as_i32(self) -> i32 {
      (*self).as_i32()
    }
  }
  
  impl AsI32 for i32 {
    #[inline]
    fn as_i32(self) -> i32 {
      self as i32
    }
  }
  
  impl AsI32 for u32 {
    #[inline]
    fn as_i32(self) -> i32 {
      self as i32
    }
  }
  
  impl AsI32 for i16 {
    #[inline]
    fn as_i32(self) -> i32 {
      self as i32
    }
  }
  
  impl AsI32 for u16 {
    #[inline]
    fn as_i32(self) -> i32 {
      self as i32
    }
  }
  
  impl AsI32 for i8 {
    #[inline]
    fn as_i32(self) -> i32 {
      self as i32
    }
  }
  
  impl AsI32 for u8 {
    #[inline]
    fn as_i32(self) -> i32 {
      self as i32
    }
  }
  
  impl AsI32 for char {
    #[inline]
    fn as_i32(self) -> i32 {
      self as i32
    }
  }
  
  impl AsI32 for usize {
    #[inline]
    fn as_i32(self) -> i32 {
      self as i32
    }
  }
  extern crate alloc as alloc_crate;
}

#[cfg(target_arch = "wasm32")]
#[unsafe(link_section = "component-type:wit-bindgen:0.62.0:wasmc:crypto@0.0.2:crypto:encoded world")]
#[doc(hidden)]
#[allow(clippy::octal_escapes)]
pub static __WIT_BINDGEN_COMPONENT_TYPE: [u8; 1997] = *b"\
\0asm\x0d\0\x01\0\0\x19\x16wit-component-encoding\x04\0\x07\xd0\x0e\x01A\x02\x01\
A\x02\x01BK\x01m\x08\x0finput-too-large\x0einvalid-length\x0binvalid-key\x0dinva\
lid-nonce\x13invalid-private-key\x12invalid-public-key\x11invalid-signature\x15a\
uthentication-failed\x04\0\x0ccrypto-error\x03\0\0\x01p}\x01j\x01\x02\x01\x01\x01\
@\x01\x04data\x02\0\x03\x04\0\x06sha256\x01\x04\x04\0\x06sha384\x01\x04\x04\0\x06\
sha512\x01\x04\x01@\x02\x03key\x02\x04data\x02\0\x03\x04\0\x0bhmac-sha256\x01\x05\
\x01j\x01\x7f\x01\x01\x01@\x03\x03key\x02\x04data\x02\x03tag\x02\0\x06\x04\0\x12\
hmac-sha256-verify\x01\x07\x01@\x04\x04salt\x02\x03ikm\x02\x04info\x02\x06length\
y\0\x03\x04\0\x0bhkdf-sha256\x01\x08\x01@\x02\x04salt\x02\x03ikm\x02\0\x03\x04\0\
\x13hkdf-sha256-extract\x01\x09\x01@\x03\x03prk\x02\x04info\x02\x06lengthy\0\x03\
\x04\0\x12hkdf-sha256-expand\x01\x0a\x01@\x04\x03key\x02\x05nonce\x02\x03aad\x02\
\x09plaintext\x02\0\x03\x04\0\x0faes-gcm-encrypt\x01\x0b\x01@\x04\x03key\x02\x05\
nonce\x02\x03aad\x02\x06sealed\x02\0\x03\x04\0\x0faes-gcm-decrypt\x01\x0c\x01@\x01\
\x0bprivate-key\x02\0\x03\x04\0\x0fp256-public-key\x01\x0d\x01@\x02\x0bprivate-k\
ey\x02\x0fpeer-public-key\x02\0\x03\x04\0\x09p256-ecdh\x01\x0e\x01@\x02\x0bpriva\
te-key\x02\x07message\x02\0\x03\x04\0\x0fp256-ecdsa-sign\x01\x0f\x01@\x03\x0apub\
lic-key\x02\x07message\x02\x09signature\x02\0\x06\x04\0\x11p256-ecdsa-verify\x01\
\x10\x01@\x01\x09signature\x02\0\x03\x04\0\x15p256-signature-to-der\x01\x11\x01@\
\x01\x03der\x02\0\x03\x04\0\x17p256-signature-from-der\x01\x12\x01@\x02\x04data\x02\
\x08fallback\x02\0\x02\x04\0\x09sha256-or\x01\x13\x04\0\x09sha384-or\x01\x13\x04\
\0\x09sha512-or\x01\x13\x01@\x03\x03key\x02\x04data\x02\x08fallback\x02\0\x02\x04\
\0\x0ehmac-sha256-or\x01\x14\x01@\x05\x04salt\x02\x03ikm\x02\x04info\x02\x06leng\
thy\x08fallback\x02\0\x02\x04\0\x0ehkdf-sha256-or\x01\x15\x01@\x03\x04salt\x02\x03\
ikm\x02\x08fallback\x02\0\x02\x04\0\x16hkdf-sha256-extract-or\x01\x16\x01@\x04\x03\
prk\x02\x04info\x02\x06lengthy\x08fallback\x02\0\x02\x04\0\x15hkdf-sha256-expand\
-or\x01\x17\x01@\x05\x03key\x02\x05nonce\x02\x03aad\x02\x09plaintext\x02\x08fall\
back\x02\0\x02\x04\0\x12aes-gcm-encrypt-or\x01\x18\x01@\x05\x03key\x02\x05nonce\x02\
\x03aad\x02\x06sealed\x02\x08fallback\x02\0\x02\x04\0\x12aes-gcm-decrypt-or\x01\x19\
\x01@\x02\x0bprivate-key\x02\x08fallback\x02\0\x02\x04\0\x12p256-public-key-or\x01\
\x1a\x01@\x03\x0bprivate-key\x02\x0fpeer-public-key\x02\x08fallback\x02\0\x02\x04\
\0\x0cp256-ecdh-or\x01\x1b\x01@\x03\x0bprivate-key\x02\x07message\x02\x08fallbac\
k\x02\0\x02\x04\0\x12p256-ecdsa-sign-or\x01\x1c\x01@\x02\x09signature\x02\x08fal\
lback\x02\0\x02\x04\0\x18p256-signature-to-der-or\x01\x1d\x01@\x02\x03der\x02\x08\
fallback\x02\0\x02\x04\0\x1ap256-signature-from-der-or\x01\x1e\x01@\x04\x03key\x02\
\x05nonce\x02\x03aad\x02\x06sealed\x02\0\x06\x04\0\x14aes-gcm-authenticate\x01\x1f\
\x01@\x02\x05first\x02\x06second\x02\0\x02\x04\0\x0cbytes-concat\x01\x20\x01@\x04\
\x04data\x02\x05starty\x03endy\x08fallback\x02\0\x02\x04\0\x0ebytes-slice-or\x01\
!\x01@\x02\x05first\x02\x06second\x02\0\x7f\x04\0\x0bbytes-equal\x01\"\x01@\x03\x05\
frame\x02\x05indexy\x08fallback\x02\0\x02\x04\0\x0eframe-field-or\x01#\x01@\x03\x05\
frame\x02\x05indexy\x08fallbacky\0y\x04\0\x0cframe-u32-or\x01$\x01@\x02\x05frame\
\x02\x05field\x02\0\x02\x04\0\x0cframe-append\x01%\x03\0\x1dwasmc:crypto/primiti\
ves@0.0.2\x05\0\x04\0\x19wasmc:crypto/crypto@0.0.2\x04\0\x0b\x0c\x01\0\x06crypto\
\x03\0\0\0G\x09producers\x01\x0cprocessed-by\x02\x0dwit-component\x070.259.0\x10\
wit-bindgen-rust\x060.62.0";

#[cfg(target_arch="wasm32")]

#[allow(dead_code,unused_variables)]
mod __wasmc_canonical_transfer {
use std::alloc::{Layout,alloc_zeroed,dealloc};
#[link(wasm_import_module="wasmc:private/canonical-memory@1")]
unsafe extern "C" {
 fn read8(p:i32)->i32;fn read32(p:i32)->i32;fn read64(p:i32)->i64;
 fn write8(p:i32,v:i32);fn write32(p:i32,v:i32);fn write64(p:i32,v:i64);
 fn own_read8(p:i32)->i32;fn own_read32(p:i32)->i32;fn own_read64(p:i32)->i64;
 fn own_write8(p:i32,v:i32);fn own_write32(p:i32,v:i32);fn own_write64(p:i32,v:i64);
 fn own_memory_size()->i32;fn lib_memory_size()->i32;
 fn copy_to_lib(d:i32,s:i32,n:i32);fn copy_from_lib(d:i32,s:i32,n:i32);
}
fn add(p:u32,n:u32)->u32{p.checked_add(n).expect("pointer overflow")}
fn range(lib:bool,p:u32,n:u32,a:u32){assert!(a.is_power_of_two()&&p%a==0);let pages=unsafe{if lib{lib_memory_size()}else{own_memory_size()}} as u32 as u64;assert!((p as u64)+(n as u64)<=pages*65536);}
fn r(lib:bool,p:u32,n:u32)->u64{range(lib,p,n,1);unsafe{match n{1=>if lib{read8(p as i32) as u32 as u64}else{own_read8(p as i32) as u32 as u64},2=>r(lib,p,1)|(r(lib,add(p,1),1)<<8),4=>if lib{read32(p as i32) as u32 as u64}else{own_read32(p as i32) as u32 as u64},8=>if lib{read64(p as i32) as u64}else{own_read64(p as i32) as u64},_=>panic!("read width")}}}
fn w(lib:bool,p:u32,x:u64,n:u32){range(lib,p,n,1);unsafe{match n{1=>if lib{write8(p as i32,x as i32)}else{own_write8(p as i32,x as i32)},2=>{w(lib,p,x,1);w(lib,add(p,1),x>>8,1)},4=>if lib{write32(p as i32,x as i32)}else{own_write32(p as i32,x as i32)},8=>if lib{write64(p as i32,x as i64)}else{own_write64(p as i32,x as i64)},_=>panic!("write width")}}}
fn zero(lib:bool,p:u32,n:u32){range(lib,p,n,1);if lib && n>0{let z=vec![0u8;n.min(65536) as usize];let mut i=0;while i<n{let k=(n-i).min(z.len() as u32);unsafe{copy_to_lib(add(p,i) as i32,z.as_ptr() as usize as i32,k as i32);}i+=k;}}else{for i in 0..n{w(lib,add(p,i),0,1);}}}
fn blit(from:bool,to:bool,s:u32,d:u32,n:u32){range(from,s,n,1);range(to,d,n,1);if from==to{if s!=d{for i in 0..n{w(to,add(d,i),r(from,add(s,i),1),1);}}}else{unsafe{if from{copy_from_lib(d as i32,s as i32,n as i32)}else{copy_to_lib(d as i32,s as i32,n as i32)}}}}
fn allocate(lib:bool,n:u32,a:u32)->u32{if n==0{return a;}let p=if lib{unsafe{realloc(0,0,a as i32,n as i32) as u32}}else{let l=Layout::from_size_align(n as usize,a as usize).unwrap();let p=unsafe{alloc_zeroed(l)};assert!(!p.is_null());p as usize as u32};range(lib,p,n,a);if lib{zero(true,p,n);}p}
struct Scratch{p:u32,l:Layout}
impl Scratch{fn new(n:u32,a:u32)->Self{let l=Layout::from_size_align(n.max(1) as usize,a as usize).unwrap();let p=allocate(false,n.max(1),a);Self{p,l}}}
impl Drop for Scratch{fn drop(&mut self){unsafe{dealloc(self.p as usize as *mut u8,self.l);}}}
#[link(wasm_import_module="wasmc:lib/wasmc-crypto@0.0.2")] unsafe extern "C" {#[link_name="cabi_realloc"]fn realloc(p:i32,n:i32,a:i32,m:i32)->i32;}
fn c_bool(s:u32,d:u32,from:bool,to:bool){range(from,s,1,1);range(to,d,1,1);let x=r(from,s,1);assert!(x<=1);w(to,d,x,1);}
fn c_u8(s:u32,d:u32,from:bool,to:bool){range(from,s,1,1);range(to,d,1,1);blit(from,to,s,d,1);}
fn c_s8(s:u32,d:u32,from:bool,to:bool){range(from,s,1,1);range(to,d,1,1);blit(from,to,s,d,1);}
fn c_u16(s:u32,d:u32,from:bool,to:bool){range(from,s,2,2);range(to,d,2,2);blit(from,to,s,d,2);}
fn c_s16(s:u32,d:u32,from:bool,to:bool){range(from,s,2,2);range(to,d,2,2);blit(from,to,s,d,2);}
fn c_u32(s:u32,d:u32,from:bool,to:bool){range(from,s,4,4);range(to,d,4,4);blit(from,to,s,d,4);}
fn c_s32(s:u32,d:u32,from:bool,to:bool){range(from,s,4,4);range(to,d,4,4);blit(from,to,s,d,4);}
fn c_u64(s:u32,d:u32,from:bool,to:bool){range(from,s,8,8);range(to,d,8,8);blit(from,to,s,d,8);}
fn c_s64(s:u32,d:u32,from:bool,to:bool){range(from,s,8,8);range(to,d,8,8);blit(from,to,s,d,8);}
fn c_f32(s:u32,d:u32,from:bool,to:bool){range(from,s,4,4);range(to,d,4,4);blit(from,to,s,d,4);}
fn c_f64(s:u32,d:u32,from:bool,to:bool){range(from,s,8,8);range(to,d,8,8);blit(from,to,s,d,8);}
fn c_char(s:u32,d:u32,from:bool,to:bool){range(from,s,4,4);range(to,d,4,4);let x=r(from,s,4);assert!(char::from_u32(x as u32).is_some());w(to,d,x,4);}
fn c_string(s:u32,d:u32,from:bool,to:bool){range(from,s,8,4);range(to,d,8,4);let p=r(from,s,4) as u32;let n=r(from,add(s,4),4) as u32;range(from,p,n,1);let mut v=Vec::with_capacity(n as usize);for i in 0..n{v.push(r(from,add(p,i),1) as u8);}assert!(std::str::from_utf8(&v).is_ok());let q=allocate(!from,n,1);blit(from,!from,p,q,n);w(to,d,q as u64,4);w(to,add(d,4),n as u64,4);}
fn c0(s:u32,d:u32,from:bool,to:bool){range(from,s,1,1);range(to,d,1,1);let x=r(from,s,1);assert!(x<8);w(to,d,x,1);}
fn c1(s:u32,d:u32,from:bool,to:bool){range(from,s,8,4);range(to,d,8,4);let p=r(from,s,4) as u32;let n=r(from,add(s,4),4) as u32;let bytes=n.checked_mul(1).expect("list size");range(from,p,bytes,1);let q=allocate(!from,bytes,1);blit(from,!from,p,q,bytes);w(to,d,q as u64,4);w(to,add(d,4),n as u64,4);}
fn c2(s:u32,d:u32,from:bool,to:bool){range(from,s,12,4);range(to,d,12,4);let tag=r(from,s,1);assert!(tag<2);w(to,d,tag,1);match tag{0=>{c1(add(s,4),add(d,4),from,to);},1=>{c0(add(s,4),add(d,4),from,to);},_=>unreachable!()};}
fn c3(s:u32,d:u32,from:bool,to:bool){range(from,s,2,1);range(to,d,2,1);let tag=r(from,s,1);assert!(tag<2);w(to,d,tag,1);match tag{0=>{c_bool(add(s,1),add(d,1),from,to);},1=>{c0(add(s,1),add(d,1),from,to);},_=>unreachable!()};}
#[link(wasm_import_module="wasmc:lib/wasmc-crypto@0.0.2")]unsafe extern "C"{#[link_name="wasmc:crypto/primitives@0.0.2#sha256"]fn raw0(p0:i32,p1:i32)->i32;#[link_name="cabi_post_wasmc:crypto/primitives@0.0.2#sha256"]fn post0(p:i32);}
#[unsafe(no_mangle)]pub unsafe extern "C" fn __wasmc_canonical_bridge_0(p0:i32,p1:i32,p2:i32){let args=Scratch::new(8, 4);w(false,add(args.p,0),(p0) as u32 as u64,4);w(false,add(add(args.p,0),4),(p1) as u32 as u64,4);c1(add(args.p,0),add(args.p,0),false,false);let result=raw0(r(false,add(args.p,0),4) as i32,r(false,add(add(args.p,0),4),4) as i32);let dst=p2 as u32;range(false,dst,12,4);zero(false,dst,12);c2(result as u32,dst,true,false);post0(result as i32);}
#[link(wasm_import_module="wasmc:lib/wasmc-crypto@0.0.2")]unsafe extern "C"{#[link_name="wasmc:crypto/primitives@0.0.2#sha384"]fn raw1(p0:i32,p1:i32)->i32;#[link_name="cabi_post_wasmc:crypto/primitives@0.0.2#sha384"]fn post1(p:i32);}
#[unsafe(no_mangle)]pub unsafe extern "C" fn __wasmc_canonical_bridge_1(p0:i32,p1:i32,p2:i32){let args=Scratch::new(8, 4);w(false,add(args.p,0),(p0) as u32 as u64,4);w(false,add(add(args.p,0),4),(p1) as u32 as u64,4);c1(add(args.p,0),add(args.p,0),false,false);let result=raw1(r(false,add(args.p,0),4) as i32,r(false,add(add(args.p,0),4),4) as i32);let dst=p2 as u32;range(false,dst,12,4);zero(false,dst,12);c2(result as u32,dst,true,false);post1(result as i32);}
#[link(wasm_import_module="wasmc:lib/wasmc-crypto@0.0.2")]unsafe extern "C"{#[link_name="wasmc:crypto/primitives@0.0.2#sha512"]fn raw2(p0:i32,p1:i32)->i32;#[link_name="cabi_post_wasmc:crypto/primitives@0.0.2#sha512"]fn post2(p:i32);}
#[unsafe(no_mangle)]pub unsafe extern "C" fn __wasmc_canonical_bridge_2(p0:i32,p1:i32,p2:i32){let args=Scratch::new(8, 4);w(false,add(args.p,0),(p0) as u32 as u64,4);w(false,add(add(args.p,0),4),(p1) as u32 as u64,4);c1(add(args.p,0),add(args.p,0),false,false);let result=raw2(r(false,add(args.p,0),4) as i32,r(false,add(add(args.p,0),4),4) as i32);let dst=p2 as u32;range(false,dst,12,4);zero(false,dst,12);c2(result as u32,dst,true,false);post2(result as i32);}
#[link(wasm_import_module="wasmc:lib/wasmc-crypto@0.0.2")]unsafe extern "C"{#[link_name="wasmc:crypto/primitives@0.0.2#hmac-sha256"]fn raw3(p0:i32,p1:i32,p2:i32,p3:i32)->i32;#[link_name="cabi_post_wasmc:crypto/primitives@0.0.2#hmac-sha256"]fn post3(p:i32);}
#[unsafe(no_mangle)]pub unsafe extern "C" fn __wasmc_canonical_bridge_3(p0:i32,p1:i32,p2:i32,p3:i32,p4:i32){let args=Scratch::new(16, 4);w(false,add(args.p,0),(p0) as u32 as u64,4);w(false,add(add(args.p,0),4),(p1) as u32 as u64,4);w(false,add(args.p,8),(p2) as u32 as u64,4);w(false,add(add(args.p,8),4),(p3) as u32 as u64,4);c1(add(args.p,0),add(args.p,0),false,false);c1(add(args.p,8),add(args.p,8),false,false);let result=raw3(r(false,add(args.p,0),4) as i32,r(false,add(add(args.p,0),4),4) as i32,r(false,add(args.p,8),4) as i32,r(false,add(add(args.p,8),4),4) as i32);let dst=p4 as u32;range(false,dst,12,4);zero(false,dst,12);c2(result as u32,dst,true,false);post3(result as i32);}
#[link(wasm_import_module="wasmc:lib/wasmc-crypto@0.0.2")]unsafe extern "C"{#[link_name="wasmc:crypto/primitives@0.0.2#hmac-sha256-verify"]fn raw4(p0:i32,p1:i32,p2:i32,p3:i32,p4:i32,p5:i32)->i32;}
#[unsafe(no_mangle)]pub unsafe extern "C" fn __wasmc_canonical_bridge_4(p0:i32,p1:i32,p2:i32,p3:i32,p4:i32,p5:i32,p6:i32){let args=Scratch::new(24, 4);w(false,add(args.p,0),(p0) as u32 as u64,4);w(false,add(add(args.p,0),4),(p1) as u32 as u64,4);w(false,add(args.p,8),(p2) as u32 as u64,4);w(false,add(add(args.p,8),4),(p3) as u32 as u64,4);w(false,add(args.p,16),(p4) as u32 as u64,4);w(false,add(add(args.p,16),4),(p5) as u32 as u64,4);c1(add(args.p,0),add(args.p,0),false,false);c1(add(args.p,8),add(args.p,8),false,false);c1(add(args.p,16),add(args.p,16),false,false);let result=raw4(r(false,add(args.p,0),4) as i32,r(false,add(add(args.p,0),4),4) as i32,r(false,add(args.p,8),4) as i32,r(false,add(add(args.p,8),4),4) as i32,r(false,add(args.p,16),4) as i32,r(false,add(add(args.p,16),4),4) as i32);let dst=p6 as u32;range(false,dst,2,1);zero(false,dst,2);c3(result as u32,dst,true,false);}
#[link(wasm_import_module="wasmc:lib/wasmc-crypto@0.0.2")]unsafe extern "C"{#[link_name="wasmc:crypto/primitives@0.0.2#hkdf-sha256"]fn raw5(p0:i32,p1:i32,p2:i32,p3:i32,p4:i32,p5:i32,p6:i32)->i32;#[link_name="cabi_post_wasmc:crypto/primitives@0.0.2#hkdf-sha256"]fn post5(p:i32);}
#[unsafe(no_mangle)]pub unsafe extern "C" fn __wasmc_canonical_bridge_5(p0:i32,p1:i32,p2:i32,p3:i32,p4:i32,p5:i32,p6:i32,p7:i32){let args=Scratch::new(28, 4);w(false,add(args.p,0),(p0) as u32 as u64,4);w(false,add(add(args.p,0),4),(p1) as u32 as u64,4);w(false,add(args.p,8),(p2) as u32 as u64,4);w(false,add(add(args.p,8),4),(p3) as u32 as u64,4);w(false,add(args.p,16),(p4) as u32 as u64,4);w(false,add(add(args.p,16),4),(p5) as u32 as u64,4);w(false,add(args.p,24),(p6) as u64,4);c1(add(args.p,0),add(args.p,0),false,false);c1(add(args.p,8),add(args.p,8),false,false);c1(add(args.p,16),add(args.p,16),false,false);c_u32(add(args.p,24),add(args.p,24),false,false);let result=raw5(r(false,add(args.p,0),4) as i32,r(false,add(add(args.p,0),4),4) as i32,r(false,add(args.p,8),4) as i32,r(false,add(add(args.p,8),4),4) as i32,r(false,add(args.p,16),4) as i32,r(false,add(add(args.p,16),4),4) as i32,(r(false,add(args.p,24),4) as i32));let dst=p7 as u32;range(false,dst,12,4);zero(false,dst,12);c2(result as u32,dst,true,false);post5(result as i32);}
#[link(wasm_import_module="wasmc:lib/wasmc-crypto@0.0.2")]unsafe extern "C"{#[link_name="wasmc:crypto/primitives@0.0.2#hkdf-sha256-extract"]fn raw6(p0:i32,p1:i32,p2:i32,p3:i32)->i32;#[link_name="cabi_post_wasmc:crypto/primitives@0.0.2#hkdf-sha256-extract"]fn post6(p:i32);}
#[unsafe(no_mangle)]pub unsafe extern "C" fn __wasmc_canonical_bridge_6(p0:i32,p1:i32,p2:i32,p3:i32,p4:i32){let args=Scratch::new(16, 4);w(false,add(args.p,0),(p0) as u32 as u64,4);w(false,add(add(args.p,0),4),(p1) as u32 as u64,4);w(false,add(args.p,8),(p2) as u32 as u64,4);w(false,add(add(args.p,8),4),(p3) as u32 as u64,4);c1(add(args.p,0),add(args.p,0),false,false);c1(add(args.p,8),add(args.p,8),false,false);let result=raw6(r(false,add(args.p,0),4) as i32,r(false,add(add(args.p,0),4),4) as i32,r(false,add(args.p,8),4) as i32,r(false,add(add(args.p,8),4),4) as i32);let dst=p4 as u32;range(false,dst,12,4);zero(false,dst,12);c2(result as u32,dst,true,false);post6(result as i32);}
#[link(wasm_import_module="wasmc:lib/wasmc-crypto@0.0.2")]unsafe extern "C"{#[link_name="wasmc:crypto/primitives@0.0.2#hkdf-sha256-expand"]fn raw7(p0:i32,p1:i32,p2:i32,p3:i32,p4:i32)->i32;#[link_name="cabi_post_wasmc:crypto/primitives@0.0.2#hkdf-sha256-expand"]fn post7(p:i32);}
#[unsafe(no_mangle)]pub unsafe extern "C" fn __wasmc_canonical_bridge_7(p0:i32,p1:i32,p2:i32,p3:i32,p4:i32,p5:i32){let args=Scratch::new(20, 4);w(false,add(args.p,0),(p0) as u32 as u64,4);w(false,add(add(args.p,0),4),(p1) as u32 as u64,4);w(false,add(args.p,8),(p2) as u32 as u64,4);w(false,add(add(args.p,8),4),(p3) as u32 as u64,4);w(false,add(args.p,16),(p4) as u64,4);c1(add(args.p,0),add(args.p,0),false,false);c1(add(args.p,8),add(args.p,8),false,false);c_u32(add(args.p,16),add(args.p,16),false,false);let result=raw7(r(false,add(args.p,0),4) as i32,r(false,add(add(args.p,0),4),4) as i32,r(false,add(args.p,8),4) as i32,r(false,add(add(args.p,8),4),4) as i32,(r(false,add(args.p,16),4) as i32));let dst=p5 as u32;range(false,dst,12,4);zero(false,dst,12);c2(result as u32,dst,true,false);post7(result as i32);}
#[link(wasm_import_module="wasmc:lib/wasmc-crypto@0.0.2")]unsafe extern "C"{#[link_name="wasmc:crypto/primitives@0.0.2#aes-gcm-encrypt"]fn raw8(p0:i32,p1:i32,p2:i32,p3:i32,p4:i32,p5:i32,p6:i32,p7:i32)->i32;#[link_name="cabi_post_wasmc:crypto/primitives@0.0.2#aes-gcm-encrypt"]fn post8(p:i32);}
#[unsafe(no_mangle)]pub unsafe extern "C" fn __wasmc_canonical_bridge_8(p0:i32,p1:i32,p2:i32,p3:i32,p4:i32,p5:i32,p6:i32,p7:i32,p8:i32){let args=Scratch::new(32, 4);w(false,add(args.p,0),(p0) as u32 as u64,4);w(false,add(add(args.p,0),4),(p1) as u32 as u64,4);w(false,add(args.p,8),(p2) as u32 as u64,4);w(false,add(add(args.p,8),4),(p3) as u32 as u64,4);w(false,add(args.p,16),(p4) as u32 as u64,4);w(false,add(add(args.p,16),4),(p5) as u32 as u64,4);w(false,add(args.p,24),(p6) as u32 as u64,4);w(false,add(add(args.p,24),4),(p7) as u32 as u64,4);c1(add(args.p,0),add(args.p,0),false,false);c1(add(args.p,8),add(args.p,8),false,false);c1(add(args.p,16),add(args.p,16),false,false);c1(add(args.p,24),add(args.p,24),false,false);let result=raw8(r(false,add(args.p,0),4) as i32,r(false,add(add(args.p,0),4),4) as i32,r(false,add(args.p,8),4) as i32,r(false,add(add(args.p,8),4),4) as i32,r(false,add(args.p,16),4) as i32,r(false,add(add(args.p,16),4),4) as i32,r(false,add(args.p,24),4) as i32,r(false,add(add(args.p,24),4),4) as i32);let dst=p8 as u32;range(false,dst,12,4);zero(false,dst,12);c2(result as u32,dst,true,false);post8(result as i32);}
#[link(wasm_import_module="wasmc:lib/wasmc-crypto@0.0.2")]unsafe extern "C"{#[link_name="wasmc:crypto/primitives@0.0.2#aes-gcm-decrypt"]fn raw9(p0:i32,p1:i32,p2:i32,p3:i32,p4:i32,p5:i32,p6:i32,p7:i32)->i32;#[link_name="cabi_post_wasmc:crypto/primitives@0.0.2#aes-gcm-decrypt"]fn post9(p:i32);}
#[unsafe(no_mangle)]pub unsafe extern "C" fn __wasmc_canonical_bridge_9(p0:i32,p1:i32,p2:i32,p3:i32,p4:i32,p5:i32,p6:i32,p7:i32,p8:i32){let args=Scratch::new(32, 4);w(false,add(args.p,0),(p0) as u32 as u64,4);w(false,add(add(args.p,0),4),(p1) as u32 as u64,4);w(false,add(args.p,8),(p2) as u32 as u64,4);w(false,add(add(args.p,8),4),(p3) as u32 as u64,4);w(false,add(args.p,16),(p4) as u32 as u64,4);w(false,add(add(args.p,16),4),(p5) as u32 as u64,4);w(false,add(args.p,24),(p6) as u32 as u64,4);w(false,add(add(args.p,24),4),(p7) as u32 as u64,4);c1(add(args.p,0),add(args.p,0),false,false);c1(add(args.p,8),add(args.p,8),false,false);c1(add(args.p,16),add(args.p,16),false,false);c1(add(args.p,24),add(args.p,24),false,false);let result=raw9(r(false,add(args.p,0),4) as i32,r(false,add(add(args.p,0),4),4) as i32,r(false,add(args.p,8),4) as i32,r(false,add(add(args.p,8),4),4) as i32,r(false,add(args.p,16),4) as i32,r(false,add(add(args.p,16),4),4) as i32,r(false,add(args.p,24),4) as i32,r(false,add(add(args.p,24),4),4) as i32);let dst=p8 as u32;range(false,dst,12,4);zero(false,dst,12);c2(result as u32,dst,true,false);post9(result as i32);}
#[link(wasm_import_module="wasmc:lib/wasmc-crypto@0.0.2")]unsafe extern "C"{#[link_name="wasmc:crypto/primitives@0.0.2#p256-public-key"]fn raw10(p0:i32,p1:i32)->i32;#[link_name="cabi_post_wasmc:crypto/primitives@0.0.2#p256-public-key"]fn post10(p:i32);}
#[unsafe(no_mangle)]pub unsafe extern "C" fn __wasmc_canonical_bridge_10(p0:i32,p1:i32,p2:i32){let args=Scratch::new(8, 4);w(false,add(args.p,0),(p0) as u32 as u64,4);w(false,add(add(args.p,0),4),(p1) as u32 as u64,4);c1(add(args.p,0),add(args.p,0),false,false);let result=raw10(r(false,add(args.p,0),4) as i32,r(false,add(add(args.p,0),4),4) as i32);let dst=p2 as u32;range(false,dst,12,4);zero(false,dst,12);c2(result as u32,dst,true,false);post10(result as i32);}
#[link(wasm_import_module="wasmc:lib/wasmc-crypto@0.0.2")]unsafe extern "C"{#[link_name="wasmc:crypto/primitives@0.0.2#p256-ecdh"]fn raw11(p0:i32,p1:i32,p2:i32,p3:i32)->i32;#[link_name="cabi_post_wasmc:crypto/primitives@0.0.2#p256-ecdh"]fn post11(p:i32);}
#[unsafe(no_mangle)]pub unsafe extern "C" fn __wasmc_canonical_bridge_11(p0:i32,p1:i32,p2:i32,p3:i32,p4:i32){let args=Scratch::new(16, 4);w(false,add(args.p,0),(p0) as u32 as u64,4);w(false,add(add(args.p,0),4),(p1) as u32 as u64,4);w(false,add(args.p,8),(p2) as u32 as u64,4);w(false,add(add(args.p,8),4),(p3) as u32 as u64,4);c1(add(args.p,0),add(args.p,0),false,false);c1(add(args.p,8),add(args.p,8),false,false);let result=raw11(r(false,add(args.p,0),4) as i32,r(false,add(add(args.p,0),4),4) as i32,r(false,add(args.p,8),4) as i32,r(false,add(add(args.p,8),4),4) as i32);let dst=p4 as u32;range(false,dst,12,4);zero(false,dst,12);c2(result as u32,dst,true,false);post11(result as i32);}
#[link(wasm_import_module="wasmc:lib/wasmc-crypto@0.0.2")]unsafe extern "C"{#[link_name="wasmc:crypto/primitives@0.0.2#p256-ecdsa-sign"]fn raw12(p0:i32,p1:i32,p2:i32,p3:i32)->i32;#[link_name="cabi_post_wasmc:crypto/primitives@0.0.2#p256-ecdsa-sign"]fn post12(p:i32);}
#[unsafe(no_mangle)]pub unsafe extern "C" fn __wasmc_canonical_bridge_12(p0:i32,p1:i32,p2:i32,p3:i32,p4:i32){let args=Scratch::new(16, 4);w(false,add(args.p,0),(p0) as u32 as u64,4);w(false,add(add(args.p,0),4),(p1) as u32 as u64,4);w(false,add(args.p,8),(p2) as u32 as u64,4);w(false,add(add(args.p,8),4),(p3) as u32 as u64,4);c1(add(args.p,0),add(args.p,0),false,false);c1(add(args.p,8),add(args.p,8),false,false);let result=raw12(r(false,add(args.p,0),4) as i32,r(false,add(add(args.p,0),4),4) as i32,r(false,add(args.p,8),4) as i32,r(false,add(add(args.p,8),4),4) as i32);let dst=p4 as u32;range(false,dst,12,4);zero(false,dst,12);c2(result as u32,dst,true,false);post12(result as i32);}
#[link(wasm_import_module="wasmc:lib/wasmc-crypto@0.0.2")]unsafe extern "C"{#[link_name="wasmc:crypto/primitives@0.0.2#p256-ecdsa-verify"]fn raw13(p0:i32,p1:i32,p2:i32,p3:i32,p4:i32,p5:i32)->i32;}
#[unsafe(no_mangle)]pub unsafe extern "C" fn __wasmc_canonical_bridge_13(p0:i32,p1:i32,p2:i32,p3:i32,p4:i32,p5:i32,p6:i32){let args=Scratch::new(24, 4);w(false,add(args.p,0),(p0) as u32 as u64,4);w(false,add(add(args.p,0),4),(p1) as u32 as u64,4);w(false,add(args.p,8),(p2) as u32 as u64,4);w(false,add(add(args.p,8),4),(p3) as u32 as u64,4);w(false,add(args.p,16),(p4) as u32 as u64,4);w(false,add(add(args.p,16),4),(p5) as u32 as u64,4);c1(add(args.p,0),add(args.p,0),false,false);c1(add(args.p,8),add(args.p,8),false,false);c1(add(args.p,16),add(args.p,16),false,false);let result=raw13(r(false,add(args.p,0),4) as i32,r(false,add(add(args.p,0),4),4) as i32,r(false,add(args.p,8),4) as i32,r(false,add(add(args.p,8),4),4) as i32,r(false,add(args.p,16),4) as i32,r(false,add(add(args.p,16),4),4) as i32);let dst=p6 as u32;range(false,dst,2,1);zero(false,dst,2);c3(result as u32,dst,true,false);}
#[link(wasm_import_module="wasmc:lib/wasmc-crypto@0.0.2")]unsafe extern "C"{#[link_name="wasmc:crypto/primitives@0.0.2#p256-signature-to-der"]fn raw14(p0:i32,p1:i32)->i32;#[link_name="cabi_post_wasmc:crypto/primitives@0.0.2#p256-signature-to-der"]fn post14(p:i32);}
#[unsafe(no_mangle)]pub unsafe extern "C" fn __wasmc_canonical_bridge_14(p0:i32,p1:i32,p2:i32){let args=Scratch::new(8, 4);w(false,add(args.p,0),(p0) as u32 as u64,4);w(false,add(add(args.p,0),4),(p1) as u32 as u64,4);c1(add(args.p,0),add(args.p,0),false,false);let result=raw14(r(false,add(args.p,0),4) as i32,r(false,add(add(args.p,0),4),4) as i32);let dst=p2 as u32;range(false,dst,12,4);zero(false,dst,12);c2(result as u32,dst,true,false);post14(result as i32);}
#[link(wasm_import_module="wasmc:lib/wasmc-crypto@0.0.2")]unsafe extern "C"{#[link_name="wasmc:crypto/primitives@0.0.2#p256-signature-from-der"]fn raw15(p0:i32,p1:i32)->i32;#[link_name="cabi_post_wasmc:crypto/primitives@0.0.2#p256-signature-from-der"]fn post15(p:i32);}
#[unsafe(no_mangle)]pub unsafe extern "C" fn __wasmc_canonical_bridge_15(p0:i32,p1:i32,p2:i32){let args=Scratch::new(8, 4);w(false,add(args.p,0),(p0) as u32 as u64,4);w(false,add(add(args.p,0),4),(p1) as u32 as u64,4);c1(add(args.p,0),add(args.p,0),false,false);let result=raw15(r(false,add(args.p,0),4) as i32,r(false,add(add(args.p,0),4),4) as i32);let dst=p2 as u32;range(false,dst,12,4);zero(false,dst,12);c2(result as u32,dst,true,false);post15(result as i32);}
#[link(wasm_import_module="wasmc:lib/wasmc-crypto@0.0.2")]unsafe extern "C"{#[link_name="wasmc:crypto/primitives@0.0.2#sha256-or"]fn raw16(p0:i32,p1:i32,p2:i32,p3:i32)->i32;#[link_name="cabi_post_wasmc:crypto/primitives@0.0.2#sha256-or"]fn post16(p:i32);}
#[unsafe(no_mangle)]pub unsafe extern "C" fn __wasmc_canonical_bridge_16(p0:i32,p1:i32,p2:i32,p3:i32,p4:i32){let args=Scratch::new(16, 4);w(false,add(args.p,0),(p0) as u32 as u64,4);w(false,add(add(args.p,0),4),(p1) as u32 as u64,4);w(false,add(args.p,8),(p2) as u32 as u64,4);w(false,add(add(args.p,8),4),(p3) as u32 as u64,4);c1(add(args.p,0),add(args.p,0),false,false);c1(add(args.p,8),add(args.p,8),false,false);let result=raw16(r(false,add(args.p,0),4) as i32,r(false,add(add(args.p,0),4),4) as i32,r(false,add(args.p,8),4) as i32,r(false,add(add(args.p,8),4),4) as i32);let dst=p4 as u32;range(false,dst,8,4);zero(false,dst,8);c1(result as u32,dst,true,false);post16(result as i32);}
#[link(wasm_import_module="wasmc:lib/wasmc-crypto@0.0.2")]unsafe extern "C"{#[link_name="wasmc:crypto/primitives@0.0.2#sha384-or"]fn raw17(p0:i32,p1:i32,p2:i32,p3:i32)->i32;#[link_name="cabi_post_wasmc:crypto/primitives@0.0.2#sha384-or"]fn post17(p:i32);}
#[unsafe(no_mangle)]pub unsafe extern "C" fn __wasmc_canonical_bridge_17(p0:i32,p1:i32,p2:i32,p3:i32,p4:i32){let args=Scratch::new(16, 4);w(false,add(args.p,0),(p0) as u32 as u64,4);w(false,add(add(args.p,0),4),(p1) as u32 as u64,4);w(false,add(args.p,8),(p2) as u32 as u64,4);w(false,add(add(args.p,8),4),(p3) as u32 as u64,4);c1(add(args.p,0),add(args.p,0),false,false);c1(add(args.p,8),add(args.p,8),false,false);let result=raw17(r(false,add(args.p,0),4) as i32,r(false,add(add(args.p,0),4),4) as i32,r(false,add(args.p,8),4) as i32,r(false,add(add(args.p,8),4),4) as i32);let dst=p4 as u32;range(false,dst,8,4);zero(false,dst,8);c1(result as u32,dst,true,false);post17(result as i32);}
#[link(wasm_import_module="wasmc:lib/wasmc-crypto@0.0.2")]unsafe extern "C"{#[link_name="wasmc:crypto/primitives@0.0.2#sha512-or"]fn raw18(p0:i32,p1:i32,p2:i32,p3:i32)->i32;#[link_name="cabi_post_wasmc:crypto/primitives@0.0.2#sha512-or"]fn post18(p:i32);}
#[unsafe(no_mangle)]pub unsafe extern "C" fn __wasmc_canonical_bridge_18(p0:i32,p1:i32,p2:i32,p3:i32,p4:i32){let args=Scratch::new(16, 4);w(false,add(args.p,0),(p0) as u32 as u64,4);w(false,add(add(args.p,0),4),(p1) as u32 as u64,4);w(false,add(args.p,8),(p2) as u32 as u64,4);w(false,add(add(args.p,8),4),(p3) as u32 as u64,4);c1(add(args.p,0),add(args.p,0),false,false);c1(add(args.p,8),add(args.p,8),false,false);let result=raw18(r(false,add(args.p,0),4) as i32,r(false,add(add(args.p,0),4),4) as i32,r(false,add(args.p,8),4) as i32,r(false,add(add(args.p,8),4),4) as i32);let dst=p4 as u32;range(false,dst,8,4);zero(false,dst,8);c1(result as u32,dst,true,false);post18(result as i32);}
#[link(wasm_import_module="wasmc:lib/wasmc-crypto@0.0.2")]unsafe extern "C"{#[link_name="wasmc:crypto/primitives@0.0.2#hmac-sha256-or"]fn raw19(p0:i32,p1:i32,p2:i32,p3:i32,p4:i32,p5:i32)->i32;#[link_name="cabi_post_wasmc:crypto/primitives@0.0.2#hmac-sha256-or"]fn post19(p:i32);}
#[unsafe(no_mangle)]pub unsafe extern "C" fn __wasmc_canonical_bridge_19(p0:i32,p1:i32,p2:i32,p3:i32,p4:i32,p5:i32,p6:i32){let args=Scratch::new(24, 4);w(false,add(args.p,0),(p0) as u32 as u64,4);w(false,add(add(args.p,0),4),(p1) as u32 as u64,4);w(false,add(args.p,8),(p2) as u32 as u64,4);w(false,add(add(args.p,8),4),(p3) as u32 as u64,4);w(false,add(args.p,16),(p4) as u32 as u64,4);w(false,add(add(args.p,16),4),(p5) as u32 as u64,4);c1(add(args.p,0),add(args.p,0),false,false);c1(add(args.p,8),add(args.p,8),false,false);c1(add(args.p,16),add(args.p,16),false,false);let result=raw19(r(false,add(args.p,0),4) as i32,r(false,add(add(args.p,0),4),4) as i32,r(false,add(args.p,8),4) as i32,r(false,add(add(args.p,8),4),4) as i32,r(false,add(args.p,16),4) as i32,r(false,add(add(args.p,16),4),4) as i32);let dst=p6 as u32;range(false,dst,8,4);zero(false,dst,8);c1(result as u32,dst,true,false);post19(result as i32);}
#[link(wasm_import_module="wasmc:lib/wasmc-crypto@0.0.2")]unsafe extern "C"{#[link_name="wasmc:crypto/primitives@0.0.2#hkdf-sha256-or"]fn raw20(p0:i32,p1:i32,p2:i32,p3:i32,p4:i32,p5:i32,p6:i32,p7:i32,p8:i32)->i32;#[link_name="cabi_post_wasmc:crypto/primitives@0.0.2#hkdf-sha256-or"]fn post20(p:i32);}
#[unsafe(no_mangle)]pub unsafe extern "C" fn __wasmc_canonical_bridge_20(p0:i32,p1:i32,p2:i32,p3:i32,p4:i32,p5:i32,p6:i32,p7:i32,p8:i32,p9:i32){let args=Scratch::new(36, 4);w(false,add(args.p,0),(p0) as u32 as u64,4);w(false,add(add(args.p,0),4),(p1) as u32 as u64,4);w(false,add(args.p,8),(p2) as u32 as u64,4);w(false,add(add(args.p,8),4),(p3) as u32 as u64,4);w(false,add(args.p,16),(p4) as u32 as u64,4);w(false,add(add(args.p,16),4),(p5) as u32 as u64,4);w(false,add(args.p,24),(p6) as u64,4);w(false,add(args.p,28),(p7) as u32 as u64,4);w(false,add(add(args.p,28),4),(p8) as u32 as u64,4);c1(add(args.p,0),add(args.p,0),false,false);c1(add(args.p,8),add(args.p,8),false,false);c1(add(args.p,16),add(args.p,16),false,false);c_u32(add(args.p,24),add(args.p,24),false,false);c1(add(args.p,28),add(args.p,28),false,false);let result=raw20(r(false,add(args.p,0),4) as i32,r(false,add(add(args.p,0),4),4) as i32,r(false,add(args.p,8),4) as i32,r(false,add(add(args.p,8),4),4) as i32,r(false,add(args.p,16),4) as i32,r(false,add(add(args.p,16),4),4) as i32,(r(false,add(args.p,24),4) as i32),r(false,add(args.p,28),4) as i32,r(false,add(add(args.p,28),4),4) as i32);let dst=p9 as u32;range(false,dst,8,4);zero(false,dst,8);c1(result as u32,dst,true,false);post20(result as i32);}
#[link(wasm_import_module="wasmc:lib/wasmc-crypto@0.0.2")]unsafe extern "C"{#[link_name="wasmc:crypto/primitives@0.0.2#hkdf-sha256-extract-or"]fn raw21(p0:i32,p1:i32,p2:i32,p3:i32,p4:i32,p5:i32)->i32;#[link_name="cabi_post_wasmc:crypto/primitives@0.0.2#hkdf-sha256-extract-or"]fn post21(p:i32);}
#[unsafe(no_mangle)]pub unsafe extern "C" fn __wasmc_canonical_bridge_21(p0:i32,p1:i32,p2:i32,p3:i32,p4:i32,p5:i32,p6:i32){let args=Scratch::new(24, 4);w(false,add(args.p,0),(p0) as u32 as u64,4);w(false,add(add(args.p,0),4),(p1) as u32 as u64,4);w(false,add(args.p,8),(p2) as u32 as u64,4);w(false,add(add(args.p,8),4),(p3) as u32 as u64,4);w(false,add(args.p,16),(p4) as u32 as u64,4);w(false,add(add(args.p,16),4),(p5) as u32 as u64,4);c1(add(args.p,0),add(args.p,0),false,false);c1(add(args.p,8),add(args.p,8),false,false);c1(add(args.p,16),add(args.p,16),false,false);let result=raw21(r(false,add(args.p,0),4) as i32,r(false,add(add(args.p,0),4),4) as i32,r(false,add(args.p,8),4) as i32,r(false,add(add(args.p,8),4),4) as i32,r(false,add(args.p,16),4) as i32,r(false,add(add(args.p,16),4),4) as i32);let dst=p6 as u32;range(false,dst,8,4);zero(false,dst,8);c1(result as u32,dst,true,false);post21(result as i32);}
#[link(wasm_import_module="wasmc:lib/wasmc-crypto@0.0.2")]unsafe extern "C"{#[link_name="wasmc:crypto/primitives@0.0.2#hkdf-sha256-expand-or"]fn raw22(p0:i32,p1:i32,p2:i32,p3:i32,p4:i32,p5:i32,p6:i32)->i32;#[link_name="cabi_post_wasmc:crypto/primitives@0.0.2#hkdf-sha256-expand-or"]fn post22(p:i32);}
#[unsafe(no_mangle)]pub unsafe extern "C" fn __wasmc_canonical_bridge_22(p0:i32,p1:i32,p2:i32,p3:i32,p4:i32,p5:i32,p6:i32,p7:i32){let args=Scratch::new(28, 4);w(false,add(args.p,0),(p0) as u32 as u64,4);w(false,add(add(args.p,0),4),(p1) as u32 as u64,4);w(false,add(args.p,8),(p2) as u32 as u64,4);w(false,add(add(args.p,8),4),(p3) as u32 as u64,4);w(false,add(args.p,16),(p4) as u64,4);w(false,add(args.p,20),(p5) as u32 as u64,4);w(false,add(add(args.p,20),4),(p6) as u32 as u64,4);c1(add(args.p,0),add(args.p,0),false,false);c1(add(args.p,8),add(args.p,8),false,false);c_u32(add(args.p,16),add(args.p,16),false,false);c1(add(args.p,20),add(args.p,20),false,false);let result=raw22(r(false,add(args.p,0),4) as i32,r(false,add(add(args.p,0),4),4) as i32,r(false,add(args.p,8),4) as i32,r(false,add(add(args.p,8),4),4) as i32,(r(false,add(args.p,16),4) as i32),r(false,add(args.p,20),4) as i32,r(false,add(add(args.p,20),4),4) as i32);let dst=p7 as u32;range(false,dst,8,4);zero(false,dst,8);c1(result as u32,dst,true,false);post22(result as i32);}
#[link(wasm_import_module="wasmc:lib/wasmc-crypto@0.0.2")]unsafe extern "C"{#[link_name="wasmc:crypto/primitives@0.0.2#aes-gcm-encrypt-or"]fn raw23(p0:i32,p1:i32,p2:i32,p3:i32,p4:i32,p5:i32,p6:i32,p7:i32,p8:i32,p9:i32)->i32;#[link_name="cabi_post_wasmc:crypto/primitives@0.0.2#aes-gcm-encrypt-or"]fn post23(p:i32);}
#[unsafe(no_mangle)]pub unsafe extern "C" fn __wasmc_canonical_bridge_23(p0:i32,p1:i32,p2:i32,p3:i32,p4:i32,p5:i32,p6:i32,p7:i32,p8:i32,p9:i32,p10:i32){let args=Scratch::new(40, 4);w(false,add(args.p,0),(p0) as u32 as u64,4);w(false,add(add(args.p,0),4),(p1) as u32 as u64,4);w(false,add(args.p,8),(p2) as u32 as u64,4);w(false,add(add(args.p,8),4),(p3) as u32 as u64,4);w(false,add(args.p,16),(p4) as u32 as u64,4);w(false,add(add(args.p,16),4),(p5) as u32 as u64,4);w(false,add(args.p,24),(p6) as u32 as u64,4);w(false,add(add(args.p,24),4),(p7) as u32 as u64,4);w(false,add(args.p,32),(p8) as u32 as u64,4);w(false,add(add(args.p,32),4),(p9) as u32 as u64,4);c1(add(args.p,0),add(args.p,0),false,false);c1(add(args.p,8),add(args.p,8),false,false);c1(add(args.p,16),add(args.p,16),false,false);c1(add(args.p,24),add(args.p,24),false,false);c1(add(args.p,32),add(args.p,32),false,false);let result=raw23(r(false,add(args.p,0),4) as i32,r(false,add(add(args.p,0),4),4) as i32,r(false,add(args.p,8),4) as i32,r(false,add(add(args.p,8),4),4) as i32,r(false,add(args.p,16),4) as i32,r(false,add(add(args.p,16),4),4) as i32,r(false,add(args.p,24),4) as i32,r(false,add(add(args.p,24),4),4) as i32,r(false,add(args.p,32),4) as i32,r(false,add(add(args.p,32),4),4) as i32);let dst=p10 as u32;range(false,dst,8,4);zero(false,dst,8);c1(result as u32,dst,true,false);post23(result as i32);}
#[link(wasm_import_module="wasmc:lib/wasmc-crypto@0.0.2")]unsafe extern "C"{#[link_name="wasmc:crypto/primitives@0.0.2#aes-gcm-decrypt-or"]fn raw24(p0:i32,p1:i32,p2:i32,p3:i32,p4:i32,p5:i32,p6:i32,p7:i32,p8:i32,p9:i32)->i32;#[link_name="cabi_post_wasmc:crypto/primitives@0.0.2#aes-gcm-decrypt-or"]fn post24(p:i32);}
#[unsafe(no_mangle)]pub unsafe extern "C" fn __wasmc_canonical_bridge_24(p0:i32,p1:i32,p2:i32,p3:i32,p4:i32,p5:i32,p6:i32,p7:i32,p8:i32,p9:i32,p10:i32){let args=Scratch::new(40, 4);w(false,add(args.p,0),(p0) as u32 as u64,4);w(false,add(add(args.p,0),4),(p1) as u32 as u64,4);w(false,add(args.p,8),(p2) as u32 as u64,4);w(false,add(add(args.p,8),4),(p3) as u32 as u64,4);w(false,add(args.p,16),(p4) as u32 as u64,4);w(false,add(add(args.p,16),4),(p5) as u32 as u64,4);w(false,add(args.p,24),(p6) as u32 as u64,4);w(false,add(add(args.p,24),4),(p7) as u32 as u64,4);w(false,add(args.p,32),(p8) as u32 as u64,4);w(false,add(add(args.p,32),4),(p9) as u32 as u64,4);c1(add(args.p,0),add(args.p,0),false,false);c1(add(args.p,8),add(args.p,8),false,false);c1(add(args.p,16),add(args.p,16),false,false);c1(add(args.p,24),add(args.p,24),false,false);c1(add(args.p,32),add(args.p,32),false,false);let result=raw24(r(false,add(args.p,0),4) as i32,r(false,add(add(args.p,0),4),4) as i32,r(false,add(args.p,8),4) as i32,r(false,add(add(args.p,8),4),4) as i32,r(false,add(args.p,16),4) as i32,r(false,add(add(args.p,16),4),4) as i32,r(false,add(args.p,24),4) as i32,r(false,add(add(args.p,24),4),4) as i32,r(false,add(args.p,32),4) as i32,r(false,add(add(args.p,32),4),4) as i32);let dst=p10 as u32;range(false,dst,8,4);zero(false,dst,8);c1(result as u32,dst,true,false);post24(result as i32);}
#[link(wasm_import_module="wasmc:lib/wasmc-crypto@0.0.2")]unsafe extern "C"{#[link_name="wasmc:crypto/primitives@0.0.2#p256-public-key-or"]fn raw25(p0:i32,p1:i32,p2:i32,p3:i32)->i32;#[link_name="cabi_post_wasmc:crypto/primitives@0.0.2#p256-public-key-or"]fn post25(p:i32);}
#[unsafe(no_mangle)]pub unsafe extern "C" fn __wasmc_canonical_bridge_25(p0:i32,p1:i32,p2:i32,p3:i32,p4:i32){let args=Scratch::new(16, 4);w(false,add(args.p,0),(p0) as u32 as u64,4);w(false,add(add(args.p,0),4),(p1) as u32 as u64,4);w(false,add(args.p,8),(p2) as u32 as u64,4);w(false,add(add(args.p,8),4),(p3) as u32 as u64,4);c1(add(args.p,0),add(args.p,0),false,false);c1(add(args.p,8),add(args.p,8),false,false);let result=raw25(r(false,add(args.p,0),4) as i32,r(false,add(add(args.p,0),4),4) as i32,r(false,add(args.p,8),4) as i32,r(false,add(add(args.p,8),4),4) as i32);let dst=p4 as u32;range(false,dst,8,4);zero(false,dst,8);c1(result as u32,dst,true,false);post25(result as i32);}
#[link(wasm_import_module="wasmc:lib/wasmc-crypto@0.0.2")]unsafe extern "C"{#[link_name="wasmc:crypto/primitives@0.0.2#p256-ecdh-or"]fn raw26(p0:i32,p1:i32,p2:i32,p3:i32,p4:i32,p5:i32)->i32;#[link_name="cabi_post_wasmc:crypto/primitives@0.0.2#p256-ecdh-or"]fn post26(p:i32);}
#[unsafe(no_mangle)]pub unsafe extern "C" fn __wasmc_canonical_bridge_26(p0:i32,p1:i32,p2:i32,p3:i32,p4:i32,p5:i32,p6:i32){let args=Scratch::new(24, 4);w(false,add(args.p,0),(p0) as u32 as u64,4);w(false,add(add(args.p,0),4),(p1) as u32 as u64,4);w(false,add(args.p,8),(p2) as u32 as u64,4);w(false,add(add(args.p,8),4),(p3) as u32 as u64,4);w(false,add(args.p,16),(p4) as u32 as u64,4);w(false,add(add(args.p,16),4),(p5) as u32 as u64,4);c1(add(args.p,0),add(args.p,0),false,false);c1(add(args.p,8),add(args.p,8),false,false);c1(add(args.p,16),add(args.p,16),false,false);let result=raw26(r(false,add(args.p,0),4) as i32,r(false,add(add(args.p,0),4),4) as i32,r(false,add(args.p,8),4) as i32,r(false,add(add(args.p,8),4),4) as i32,r(false,add(args.p,16),4) as i32,r(false,add(add(args.p,16),4),4) as i32);let dst=p6 as u32;range(false,dst,8,4);zero(false,dst,8);c1(result as u32,dst,true,false);post26(result as i32);}
#[link(wasm_import_module="wasmc:lib/wasmc-crypto@0.0.2")]unsafe extern "C"{#[link_name="wasmc:crypto/primitives@0.0.2#p256-ecdsa-sign-or"]fn raw27(p0:i32,p1:i32,p2:i32,p3:i32,p4:i32,p5:i32)->i32;#[link_name="cabi_post_wasmc:crypto/primitives@0.0.2#p256-ecdsa-sign-or"]fn post27(p:i32);}
#[unsafe(no_mangle)]pub unsafe extern "C" fn __wasmc_canonical_bridge_27(p0:i32,p1:i32,p2:i32,p3:i32,p4:i32,p5:i32,p6:i32){let args=Scratch::new(24, 4);w(false,add(args.p,0),(p0) as u32 as u64,4);w(false,add(add(args.p,0),4),(p1) as u32 as u64,4);w(false,add(args.p,8),(p2) as u32 as u64,4);w(false,add(add(args.p,8),4),(p3) as u32 as u64,4);w(false,add(args.p,16),(p4) as u32 as u64,4);w(false,add(add(args.p,16),4),(p5) as u32 as u64,4);c1(add(args.p,0),add(args.p,0),false,false);c1(add(args.p,8),add(args.p,8),false,false);c1(add(args.p,16),add(args.p,16),false,false);let result=raw27(r(false,add(args.p,0),4) as i32,r(false,add(add(args.p,0),4),4) as i32,r(false,add(args.p,8),4) as i32,r(false,add(add(args.p,8),4),4) as i32,r(false,add(args.p,16),4) as i32,r(false,add(add(args.p,16),4),4) as i32);let dst=p6 as u32;range(false,dst,8,4);zero(false,dst,8);c1(result as u32,dst,true,false);post27(result as i32);}
#[link(wasm_import_module="wasmc:lib/wasmc-crypto@0.0.2")]unsafe extern "C"{#[link_name="wasmc:crypto/primitives@0.0.2#p256-signature-to-der-or"]fn raw28(p0:i32,p1:i32,p2:i32,p3:i32)->i32;#[link_name="cabi_post_wasmc:crypto/primitives@0.0.2#p256-signature-to-der-or"]fn post28(p:i32);}
#[unsafe(no_mangle)]pub unsafe extern "C" fn __wasmc_canonical_bridge_28(p0:i32,p1:i32,p2:i32,p3:i32,p4:i32){let args=Scratch::new(16, 4);w(false,add(args.p,0),(p0) as u32 as u64,4);w(false,add(add(args.p,0),4),(p1) as u32 as u64,4);w(false,add(args.p,8),(p2) as u32 as u64,4);w(false,add(add(args.p,8),4),(p3) as u32 as u64,4);c1(add(args.p,0),add(args.p,0),false,false);c1(add(args.p,8),add(args.p,8),false,false);let result=raw28(r(false,add(args.p,0),4) as i32,r(false,add(add(args.p,0),4),4) as i32,r(false,add(args.p,8),4) as i32,r(false,add(add(args.p,8),4),4) as i32);let dst=p4 as u32;range(false,dst,8,4);zero(false,dst,8);c1(result as u32,dst,true,false);post28(result as i32);}
#[link(wasm_import_module="wasmc:lib/wasmc-crypto@0.0.2")]unsafe extern "C"{#[link_name="wasmc:crypto/primitives@0.0.2#p256-signature-from-der-or"]fn raw29(p0:i32,p1:i32,p2:i32,p3:i32)->i32;#[link_name="cabi_post_wasmc:crypto/primitives@0.0.2#p256-signature-from-der-or"]fn post29(p:i32);}
#[unsafe(no_mangle)]pub unsafe extern "C" fn __wasmc_canonical_bridge_29(p0:i32,p1:i32,p2:i32,p3:i32,p4:i32){let args=Scratch::new(16, 4);w(false,add(args.p,0),(p0) as u32 as u64,4);w(false,add(add(args.p,0),4),(p1) as u32 as u64,4);w(false,add(args.p,8),(p2) as u32 as u64,4);w(false,add(add(args.p,8),4),(p3) as u32 as u64,4);c1(add(args.p,0),add(args.p,0),false,false);c1(add(args.p,8),add(args.p,8),false,false);let result=raw29(r(false,add(args.p,0),4) as i32,r(false,add(add(args.p,0),4),4) as i32,r(false,add(args.p,8),4) as i32,r(false,add(add(args.p,8),4),4) as i32);let dst=p4 as u32;range(false,dst,8,4);zero(false,dst,8);c1(result as u32,dst,true,false);post29(result as i32);}
#[link(wasm_import_module="wasmc:lib/wasmc-crypto@0.0.2")]unsafe extern "C"{#[link_name="wasmc:crypto/primitives@0.0.2#aes-gcm-authenticate"]fn raw30(p0:i32,p1:i32,p2:i32,p3:i32,p4:i32,p5:i32,p6:i32,p7:i32)->i32;}
#[unsafe(no_mangle)]pub unsafe extern "C" fn __wasmc_canonical_bridge_30(p0:i32,p1:i32,p2:i32,p3:i32,p4:i32,p5:i32,p6:i32,p7:i32,p8:i32){let args=Scratch::new(32, 4);w(false,add(args.p,0),(p0) as u32 as u64,4);w(false,add(add(args.p,0),4),(p1) as u32 as u64,4);w(false,add(args.p,8),(p2) as u32 as u64,4);w(false,add(add(args.p,8),4),(p3) as u32 as u64,4);w(false,add(args.p,16),(p4) as u32 as u64,4);w(false,add(add(args.p,16),4),(p5) as u32 as u64,4);w(false,add(args.p,24),(p6) as u32 as u64,4);w(false,add(add(args.p,24),4),(p7) as u32 as u64,4);c1(add(args.p,0),add(args.p,0),false,false);c1(add(args.p,8),add(args.p,8),false,false);c1(add(args.p,16),add(args.p,16),false,false);c1(add(args.p,24),add(args.p,24),false,false);let result=raw30(r(false,add(args.p,0),4) as i32,r(false,add(add(args.p,0),4),4) as i32,r(false,add(args.p,8),4) as i32,r(false,add(add(args.p,8),4),4) as i32,r(false,add(args.p,16),4) as i32,r(false,add(add(args.p,16),4),4) as i32,r(false,add(args.p,24),4) as i32,r(false,add(add(args.p,24),4),4) as i32);let dst=p8 as u32;range(false,dst,2,1);zero(false,dst,2);c3(result as u32,dst,true,false);}
#[link(wasm_import_module="wasmc:lib/wasmc-crypto@0.0.2")]unsafe extern "C"{#[link_name="wasmc:crypto/primitives@0.0.2#bytes-concat"]fn raw31(p0:i32,p1:i32,p2:i32,p3:i32)->i32;#[link_name="cabi_post_wasmc:crypto/primitives@0.0.2#bytes-concat"]fn post31(p:i32);}
#[unsafe(no_mangle)]pub unsafe extern "C" fn __wasmc_canonical_bridge_31(p0:i32,p1:i32,p2:i32,p3:i32,p4:i32){let args=Scratch::new(16, 4);w(false,add(args.p,0),(p0) as u32 as u64,4);w(false,add(add(args.p,0),4),(p1) as u32 as u64,4);w(false,add(args.p,8),(p2) as u32 as u64,4);w(false,add(add(args.p,8),4),(p3) as u32 as u64,4);c1(add(args.p,0),add(args.p,0),false,false);c1(add(args.p,8),add(args.p,8),false,false);let result=raw31(r(false,add(args.p,0),4) as i32,r(false,add(add(args.p,0),4),4) as i32,r(false,add(args.p,8),4) as i32,r(false,add(add(args.p,8),4),4) as i32);let dst=p4 as u32;range(false,dst,8,4);zero(false,dst,8);c1(result as u32,dst,true,false);post31(result as i32);}
#[link(wasm_import_module="wasmc:lib/wasmc-crypto@0.0.2")]unsafe extern "C"{#[link_name="wasmc:crypto/primitives@0.0.2#bytes-slice-or"]fn raw32(p0:i32,p1:i32,p2:i32,p3:i32,p4:i32,p5:i32)->i32;#[link_name="cabi_post_wasmc:crypto/primitives@0.0.2#bytes-slice-or"]fn post32(p:i32);}
#[unsafe(no_mangle)]pub unsafe extern "C" fn __wasmc_canonical_bridge_32(p0:i32,p1:i32,p2:i32,p3:i32,p4:i32,p5:i32,p6:i32){let args=Scratch::new(24, 4);w(false,add(args.p,0),(p0) as u32 as u64,4);w(false,add(add(args.p,0),4),(p1) as u32 as u64,4);w(false,add(args.p,8),(p2) as u64,4);w(false,add(args.p,12),(p3) as u64,4);w(false,add(args.p,16),(p4) as u32 as u64,4);w(false,add(add(args.p,16),4),(p5) as u32 as u64,4);c1(add(args.p,0),add(args.p,0),false,false);c_u32(add(args.p,8),add(args.p,8),false,false);c_u32(add(args.p,12),add(args.p,12),false,false);c1(add(args.p,16),add(args.p,16),false,false);let result=raw32(r(false,add(args.p,0),4) as i32,r(false,add(add(args.p,0),4),4) as i32,(r(false,add(args.p,8),4) as i32),(r(false,add(args.p,12),4) as i32),r(false,add(args.p,16),4) as i32,r(false,add(add(args.p,16),4),4) as i32);let dst=p6 as u32;range(false,dst,8,4);zero(false,dst,8);c1(result as u32,dst,true,false);post32(result as i32);}
#[link(wasm_import_module="wasmc:lib/wasmc-crypto@0.0.2")]unsafe extern "C"{#[link_name="wasmc:crypto/primitives@0.0.2#bytes-equal"]fn raw33(p0:i32,p1:i32,p2:i32,p3:i32)->i32;}
#[unsafe(no_mangle)]pub unsafe extern "C" fn __wasmc_canonical_bridge_33(p0:i32,p1:i32,p2:i32,p3:i32)->i32{let args=Scratch::new(16, 4);w(false,add(args.p,0),(p0) as u32 as u64,4);w(false,add(add(args.p,0),4),(p1) as u32 as u64,4);w(false,add(args.p,8),(p2) as u32 as u64,4);w(false,add(add(args.p,8),4),(p3) as u32 as u64,4);c1(add(args.p,0),add(args.p,0),false,false);c1(add(args.p,8),add(args.p,8),false,false);let result=raw33(r(false,add(args.p,0),4) as i32,r(false,add(add(args.p,0),4),4) as i32,r(false,add(args.p,8),4) as i32,r(false,add(add(args.p,8),4),4) as i32);let out=Scratch::new(1,1);let bit=(result) as u32;assert!(bit<=1);w(false,out.p,bit as u64,1);c_bool(out.p,out.p,false,false);(r(false,out.p,1) as i32)}
#[link(wasm_import_module="wasmc:lib/wasmc-crypto@0.0.2")]unsafe extern "C"{#[link_name="wasmc:crypto/primitives@0.0.2#frame-field-or"]fn raw34(p0:i32,p1:i32,p2:i32,p3:i32,p4:i32)->i32;#[link_name="cabi_post_wasmc:crypto/primitives@0.0.2#frame-field-or"]fn post34(p:i32);}
#[unsafe(no_mangle)]pub unsafe extern "C" fn __wasmc_canonical_bridge_34(p0:i32,p1:i32,p2:i32,p3:i32,p4:i32,p5:i32){let args=Scratch::new(20, 4);w(false,add(args.p,0),(p0) as u32 as u64,4);w(false,add(add(args.p,0),4),(p1) as u32 as u64,4);w(false,add(args.p,8),(p2) as u64,4);w(false,add(args.p,12),(p3) as u32 as u64,4);w(false,add(add(args.p,12),4),(p4) as u32 as u64,4);c1(add(args.p,0),add(args.p,0),false,false);c_u32(add(args.p,8),add(args.p,8),false,false);c1(add(args.p,12),add(args.p,12),false,false);let result=raw34(r(false,add(args.p,0),4) as i32,r(false,add(add(args.p,0),4),4) as i32,(r(false,add(args.p,8),4) as i32),r(false,add(args.p,12),4) as i32,r(false,add(add(args.p,12),4),4) as i32);let dst=p5 as u32;range(false,dst,8,4);zero(false,dst,8);c1(result as u32,dst,true,false);post34(result as i32);}
#[link(wasm_import_module="wasmc:lib/wasmc-crypto@0.0.2")]unsafe extern "C"{#[link_name="wasmc:crypto/primitives@0.0.2#frame-u32-or"]fn raw35(p0:i32,p1:i32,p2:i32,p3:i32)->i32;}
#[unsafe(no_mangle)]pub unsafe extern "C" fn __wasmc_canonical_bridge_35(p0:i32,p1:i32,p2:i32,p3:i32)->i32{let args=Scratch::new(16, 4);w(false,add(args.p,0),(p0) as u32 as u64,4);w(false,add(add(args.p,0),4),(p1) as u32 as u64,4);w(false,add(args.p,8),(p2) as u64,4);w(false,add(args.p,12),(p3) as u64,4);c1(add(args.p,0),add(args.p,0),false,false);c_u32(add(args.p,8),add(args.p,8),false,false);c_u32(add(args.p,12),add(args.p,12),false,false);let result=raw35(r(false,add(args.p,0),4) as i32,r(false,add(add(args.p,0),4),4) as i32,(r(false,add(args.p,8),4) as i32),(r(false,add(args.p,12),4) as i32));let out=Scratch::new(4,4);w(false,out.p,(result) as u64,4);c_u32(out.p,out.p,false,false);(r(false,out.p,4) as i32)}
#[link(wasm_import_module="wasmc:lib/wasmc-crypto@0.0.2")]unsafe extern "C"{#[link_name="wasmc:crypto/primitives@0.0.2#frame-append"]fn raw36(p0:i32,p1:i32,p2:i32,p3:i32)->i32;#[link_name="cabi_post_wasmc:crypto/primitives@0.0.2#frame-append"]fn post36(p:i32);}
#[unsafe(no_mangle)]pub unsafe extern "C" fn __wasmc_canonical_bridge_36(p0:i32,p1:i32,p2:i32,p3:i32,p4:i32){let args=Scratch::new(16, 4);w(false,add(args.p,0),(p0) as u32 as u64,4);w(false,add(add(args.p,0),4),(p1) as u32 as u64,4);w(false,add(args.p,8),(p2) as u32 as u64,4);w(false,add(add(args.p,8),4),(p3) as u32 as u64,4);c1(add(args.p,0),add(args.p,0),false,false);c1(add(args.p,8),add(args.p,8),false,false);let result=raw36(r(false,add(args.p,0),4) as i32,r(false,add(add(args.p,0),4),4) as i32,r(false,add(args.p,8),4) as i32,r(false,add(add(args.p,8),4),4) as i32);let dst=p4 as u32;range(false,dst,8,4);zero(false,dst,8);c1(result as u32,dst,true,false);post36(result as i32);}
}
