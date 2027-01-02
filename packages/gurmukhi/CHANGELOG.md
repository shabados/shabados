# Changelog

## 1.0.0 (2027-01-02)


### Features

* add JS binding generation via uniffi-bindgen-js and uniffi-bindgen-node-js ([811337c](https://github.com/shabados/shabados/commit/811337cacec3c55feec0d130b36c98040f757749))
* add kotlin uniffi bindings ([7984e5d](https://github.com/shabados/shabados/commit/7984e5d73ee95ad548a156f86c04eed6ca62698f))
* add markup module with remove and detect functions ([8d37e5c](https://github.com/shabados/shabados/commit/8d37e5c0cf8798fe2e284eddd65c128faea47a56))
* add Python UniFFI binding generation ([ba0f7bf](https://github.com/shabados/shabados/commit/ba0f7bf71ba7711e0e612d1ef0aa4e1ab107bba3))
* add rust ascii functions ([3e28c0c](https://github.com/shabados/shabados/commit/3e28c0c4d7f8a3e3b1f4d7c18c9381cc6c1bf5c5))
* add rust unicode functions ([4d600ca](https://github.com/shabados/shabados/commit/4d600ca9576d6a12ae238c8853ac864dabde1000))
* add swift uniffi bindings ([8a00719](https://github.com/shabados/shabados/commit/8a00719692f09882785739b726454344e8dcb78e))
* add transcribe module with Latin, LatinScholar, and Devanagari schemes ([e84973f](https://github.com/shabados/shabados/commit/e84973fe3beb3bb5e87f49cc57835a3e136b786c))
* cross-platform native builds and language package publishing ([3840a29](https://github.com/shabados/shabados/commit/3840a2915bf15de3dc218e63d1917b04593b8aef))
* cross-platform smoke test matrix (linux, macOS, windows) ([7bdd848](https://github.com/shabados/shabados/commit/7bdd848226c5c7f51e6b1d7b9f0ea4debab81612))
* emit .js + .d.ts for JavaScript WASM binding via tsc ([f5ebe2b](https://github.com/shabados/shabados/commit/f5ebe2b962ad1e4a614370c23f7edbda2ef0570f))
* **gurmukhi:** classify titles structurally rather than by lookup ([d878f7d](https://github.com/shabados/shabados/commit/d878f7d628185e7efa8fa2bcc886abf9e3e2dd48))
* **gurmukhi:** give React Native its own npm package ([6bef72c](https://github.com/shabados/shabados/commit/6bef72c844ccc37b8d14b500c984e8ad41069424))
* **ios:** strip vishraam markers through packages/gurmukhi ([3a49287](https://github.com/shabados/shabados/commit/3a49287fa921459710b93609bee863f7dcbb3856))
* npm publish path and release version sync for all bindings ([fd735fd](https://github.com/shabados/shabados/commit/fd735fd51e867ae79e6516b43a7a286793ff9a72))
* React Native support via uniffi-bindgen-react-native, same npm package ([d05cb40](https://github.com/shabados/shabados/commit/d05cb40f335bab54aedb2079f9b3d93fc5c95ff3))
* rename markup to feature, add vowel/modifier/line-ending variants ([b2c6354](https://github.com/shabados/shabados/commit/b2c63549cd6d0fdc019b48029febed6deb79fdbb))
* replace ruby pure implementation with uniffi bindings ([bcedba6](https://github.com/shabados/shabados/commit/bcedba645ffba0bd90195b6297d21ebbb7834807))
* upgrade uniffi to 0.30 and export to_unicode ([eea963a](https://github.com/shabados/shabados/commit/eea963ac0db265a9aa25fdd4baad45042a95507c))


### Bug Fixes

* add node types to tsconfig for uniffi runtime compilation ([a720afe](https://github.com/shabados/shabados/commit/a720afe67d16e79d37ea43c1bc6ff2cc9006672a))
* **gurmukhi:** declare the full dependency chain for the Apple tasks ([532f632](https://github.com/shabados/shabados/commit/532f632b863566b397e7878b98e5d70245192bcc))
* **gurmukhi:** give npm a path it reads as a file, and rehearse the real commands ([de2839f](https://github.com/shabados/shabados/commit/de2839ffe719a92f28e223d0df9881a583b32abb))
* **gurmukhi:** install the Apple targets where the toolchain is actually managed ([5f8cb5e](https://github.com/shabados/shabados/commit/5f8cb5eaf029f252ca40e858a3d92dd7f35b7cc1))
* **gurmukhi:** keep the binding generator out of the library ([b848a53](https://github.com/shabados/shabados/commit/b848a53b321a482aa596611e45c8992fe1ef9115))
* **gurmukhi:** make every binding work the way its README says ([59edf55](https://github.com/shabados/shabados/commit/59edf55016e095e841aea0cb9d9234aa1c6f6311))
* **gurmukhi:** normalising twice is the same as once ([5f220c4](https://github.com/shabados/shabados/commit/5f220c4f17d08c244eb4549a465953fadf82fcd7))
* **gurmukhi:** read words the same beside a vishraam, and leave ASCII alone ([57519a7](https://github.com/shabados/shabados/commit/57519a74d212e1b0cff4db0af3839166f57c5510))
* install JS devDependencies in CI and size-optimize WASM binary ([bb586a7](https://github.com/shabados/shabados/commit/bb586a794f5509a16a83066c00d3cf1e129533e9))
* install zig for cargo-zigbuild in CI and local tasks ([fa1ad71](https://github.com/shabados/shabados/commit/fa1ad714aa30fac5c1a159804117380e2b534ca1))
* macOS dylib install name and rpath for Swift smoke test ([1a6536f](https://github.com/shabados/shabados/commit/1a6536f85a006ce1397d2ab1b2873117a258617f))
* pin binaryen tag so mise resolves wasm-opt correctly in CI ([b0ddc5e](https://github.com/shabados/shabados/commit/b0ddc5ea984d57bbd9f526d6b7d57f2f8218244f))
* return character indices instead of byte offsets from detect ([a90ea60](https://github.com/shabados/shabados/commit/a90ea60ea69e299cbb374b586d19cd11da93f2aa))
* Ruby symlink depth and Kotlin smoke via Gradle ([66a8ad4](https://github.com/shabados/shabados/commit/66a8ad47db2a864123189c0369349aa9b096591d))
* set Swift minimum platform targets to avoid compat shim linker error ([8549f83](https://github.com/shabados/shabados/commit/8549f8302601828f0dd13275157d0991aa503fe0))
* smoke:stage handles missing dirs, rename generate job ([c727608](https://github.com/shabados/shabados/commit/c72760848d224cb236185efada5057d3316c9c15))
* sudo gem install on Linux, skip setup-swift on macOS ([ebe9d8b](https://github.com/shabados/shabados/commit/ebe9d8b0dd411fc2c008c0134e2cacc3df1a1fad))
* update JS post-processing scripts for crate rename ([00b741a](https://github.com/shabados/shabados/commit/00b741a8b8821247a2db91388846ca45f6b88b2a))
* use FFI.map_library_name for platform-aware Ruby lib loading ([0a696cf](https://github.com/shabados/shabados/commit/0a696cf2a42ef9089fae2fe5b1932214e9f71e94))


### Continuous Integration

* **gurmukhi:** publish every package from a release tag ([cc21714](https://github.com/shabados/shabados/commit/cc21714334f2223df9a3481268d4b7a40178a45c))
