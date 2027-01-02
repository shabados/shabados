# Contributing

Please see our [community docs on contributing](https://shabados.com/docs/community/contributing).

This document is for developers contributing to source code.

## Architecture

All logic lives in Rust (`src/`). [UniFFI](https://mozilla.github.io/uniffi-rs/) generates language bindings from the compiled library — the bindings are derived, not hand-written. Contributing means writing Rust.

## Prerequisites

Install [Mise](https://mise.jdx.dev/) for tool version management, then:

```shell
mise install
```

This installs Rust (with WASM target), Bun, and Python.

## Build & test

```shell
mise run build          # Build Rust cdylib (.so/.dylib/.dll)
mise run build:wasm     # Build WASM binary
mise run test           # Run Rust tests
mise run fmt            # Check formatting
mise run lint           # Run clippy
mise run check          # All of the above
```

## Generate bindings

```shell
mise run generate:all   # Build + generate everything
```

Or per-language:

```shell
mise run generate:ruby
mise run generate:kotlin
mise run generate:swift
mise run generate:python
mise run generate:javascript   # WASM
```

The Python and Ruby bindings load the library from their own folder, so put it there before you use them:

```shell
mise run smoke:stage
```

JavaScript bindings go through post-processing: `scripts/flatten-wasm-namespace.ts` flattens the WASM module namespace.

## Adding a new function

1. Write the function in the appropriate `src/*.rs` module
2. Annotate with `#[uniffi::export]`
3. Add tests in `tests/`
4. Add it to `bindings/react-native/src/index.ts`, the React Native entry point, which is written by hand. `mise run smoke:javascript` fails if you forget
5. Run `mise run generate:all` to regenerate all bindings

The other bindings pick it up on their own.

## Project layout

```
src/
  lib.rs                  # Crate root
  ascii.rs                # to_ascii
  unicode.rs              # to_unicode, UnicodeStandard enum
  unicode/normalize.rs    # normalize_unicode
  transcribe.rs           # transcribe, Script enum
  transcribe/schemes/     # Per-script implementations (devanagari, latin, latin_scholar)
  transcribe/constants.rs # Shared character class patterns
  feature.rs              # detect, remove, Feature enum, grouping helpers
  helpers.rs              # Internal macros (pipe!, translation_map!, regex!)
bindings/
  javascript/             # npm package (WASM)
  react-native/           # npm package for React Native (JSI)
  python/                 # PyPI package
  ruby/                   # RubyGems gem
  kotlin/                 # Gradle / JNA
  swift/                  # Swift Package Manager
tests/                    # Integration tests
scripts/                  # JS post-generation transforms
mise.toml                 # Build tasks and tool versions
```

## Commits & releases

Commits follow [Conventional Commits](https://www.conventionalcommits.org/), and the prefix decides the next version:

- `feat:` → minor (1.0.0 → 1.1.0)
- `fix:` → patch (1.0.0 → 1.0.1)
- `feat!:` or `BREAKING CHANGE:` footer → major (1.0.0 → 2.0.0)
- `chore:`, `ci:`, `docs:`, `refactor:`, `style:`, `test:` → no release

[release-please](https://github.com/googleapis/release-please) keeps a release pull request open with the version and changelog. Merging it tags the release, and [gurmukhi-publish.yml](../../.github/workflows/gurmukhi-publish.yml) builds every package from the tag, tries each on the systems it is for, and publishes them to Maven Central, RubyGems, PyPI, npm and crates.io. A published version can't be replaced, only followed by a new one. [How we work](../../docs/how-we-work.md#releases) says when to merge it, and when a maintainer has to say yes first.

The registries' secrets are in the repository's `registries` environment. Limit it to tags that match `gurmukhi-v*`, so that a workflow on a branch can't read them, and give it no required reviewers.

To see what would be published, run that workflow by hand on any branch: it does everything but the publishing. To build the packages yourself, use the `pack:*` tasks, then `mise run try:packages`.

## Thank you

Your contributions to open source, large or small, make great projects like this possible. Thank you for taking the time to participate in this project.
