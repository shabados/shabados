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

### Registries

Every registry but Maven Central trusts our workflow instead of a token ([trusted publishing](https://docs.npmjs.com/trusted-publishers)), so there is nothing to leak or renew. Each is told the same four things: owner `shabados`, repository `shabados`, workflow `gurmukhi-publish.yml`, environment `registries`.

The `registries` environment is in the repository's settings. It is limited to tags that match `gurmukhi-v*`, so that a branch can't publish, and has no required reviewers.

| Registry | Before the first release |
| --- | --- |
| PyPI, RubyGems | Add a pending publisher for `gurmukhi`. RubyGems also shows an owner ID: save it as the environment's variable `RUBYGEMS_OWNER_ID`. |
| npm, crates.io | They only trust a workflow with a package that exists, so a maintainer publishes an empty `0.0.0` by hand first: `gurmukhi` and `react-native-gurmukhi` on npm, `gurmukhi` on crates.io. npm drops the trust if it isn't used within two days, so set it up just before releasing. |
| Maven Central | It has no trusted publishing. The environment holds `MAVEN_USERNAME` and `MAVEN_PASSWORD` (a user token), and `MAVEN_SIGNING_KEY` and `MAVEN_SIGNING_PASSWORD` (a GPG key). |

To see what would be published, run that workflow by hand on any branch: it does everything but the publishing. To build the packages yourself, use the `pack:*` tasks, then `mise run try:packages`.

## Thank you

Your contributions to open source, large or small, make great projects like this possible. Thank you for taking the time to participate in this project.
