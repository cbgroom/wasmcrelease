# WAsmC v0.0.34 compiler delivery

The default compiler carrier uses Binaryen 126 `-Oz` with the Wasm 2.0
feature boundary. The release includes the raw module and a gzip delivery
copy, with a receipt binding the compressed bytes to the exact raw compiler.
Consumers that negotiate HTTP compression continue to fetch the ordinary
Wasm URL. For offline use, decompress `wasmc_compiler.wasm.gz` before loading.
The 44 Lib Roots, CoreLib, catalog routes and Host ABI retain their prior
product inputs.
