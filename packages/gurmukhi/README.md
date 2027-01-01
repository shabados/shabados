# Gurmukhi

Convert, transcribe, normalize, and analyze Gurmukhi text. Successor to [gurmukhi-utils](https://github.com/shabados/gurmukhi-utils/tree/3.2.2). Rust core with bindings for JavaScript, Python, Ruby, Kotlin, and Swift.

## Install

Not published yet: no registry has `gurmukhi`. Until the first release, build it from this folder ([CONTRIBUTING.md](CONTRIBUTING.md)). The commands below work from then on, except Swift's, which also needs a `shabados/gurmukhi` repository: Swift packages install from the root of a git repository, and this one is a folder.

**Rust**

```shell
cargo add gurmukhi
```

**JavaScript** ([npm](https://www.npmjs.com/package/gurmukhi))

```shell
npm i gurmukhi
```

Uses WASM — works in Node, Bun, and browsers.

**Python** ([PyPI](https://pypi.org/project/gurmukhi/))

```shell
pip install gurmukhi
```

**Ruby** ([RubyGems](https://rubygems.org/gems/gurmukhi))

```shell
gem install gurmukhi
```

**Kotlin** (Gradle)

```kotlin
implementation("com.shabados:gurmukhi:1.0.0")
```

**Swift** (SPM)

```swift
.package(url: "https://github.com/shabados/gurmukhi.git", from: "1.0.0")
```

## API

All languages get the same functions from a single Rust core. Examples below show Rust and JavaScript — other languages follow the same signatures with idiomatic naming (see [naming conventions](#naming-conventions)).

### to_ascii

Converts Gurmukhi Unicode to the legacy ASCII encoding used by older fonts and databases.

```rust
use gurmukhi::ascii::to_ascii;

assert_eq!(to_ascii("ਗੁਰੂ".into()), "gurU");
assert_eq!(to_ascii("ਸਬਦ".into()), "sbd");
```

```javascript
import { toAscii } from 'gurmukhi'

toAscii('ਗੁਰੂ') // "gurU"
```

### to_unicode

Converts ASCII-encoded (or mixed) Gurmukhi to normalized Unicode. Requires a [`UnicodeStandard`](#unicodestandard) — Sant Lipi is recommended for better rendering across fonts.

```rust
use gurmukhi::unicode::{to_unicode, UnicodeStandard};

assert_eq!(to_unicode("gurU".into(), UnicodeStandard::SantLipi), "ਗੁਰੂ");
```

```javascript
import { toUnicode } from 'gurmukhi'

toUnicode('gurU', 'SantLipi') // "ਗੁਰੂ"
```

#### UnicodeStandard

| Variant             | Use                                                                 |
| ------------------- | ------------------------------------------------------------------- |
| `SantLipi`          | Recommended. Preserves yayya variants using variation selectors.    |
| `UnicodeConsortium` | Official Unicode encoding. Destructive for open-top yayya variants. |

### normalize_unicode

Normalizes Gurmukhi Unicode to canonical form — orders diacritics, sorts variation selectors, and replaces decomposed vowel sequences with precomposed equivalents.

Called internally by `to_ascii` and `transcribe`, but also available directly when working with raw Unicode Gurmukhi input.

```rust
use gurmukhi::unicode::normalize::normalize_unicode;

assert_eq!(normalize_unicode("ਅੌ".into()), "ਔ"); // decomposed → precomposed
```

```javascript
import { normalizeUnicode } from 'gurmukhi'

normalizeUnicode('ਅੌ') // "ਔ"
```

### transcribe

Renders Gurmukhi text in another script. Each [`Script`](#script) target is an opinionated conversion for a specific audience.

```rust
use gurmukhi::transcribe::{transcribe, Script};

assert_eq!(transcribe("ਸੁਤੁ".into(), Script::LatinScholar), "sutu");
assert_eq!(transcribe("ਸੁਤੁ".into(), Script::Latin), "sut");
assert_eq!(transcribe("ਜਾਨ".into(), Script::Latin), "jān");
assert_eq!(transcribe("ਕ".into(), Script::Devanagari), "क");
```

```javascript
import { transcribe } from 'gurmukhi'

transcribe('ਸੁਤੁ', 'LatinScholar') // "sutu"
transcribe('ਸੁਤੁ', 'Latin') // "sut"
transcribe('ਕ', 'Devanagari') // "क"
```

#### Script

| Variant        | Audience         | Behavior                                                                                          |
| -------------- | ---------------- | ------------------------------------------------------------------------------------------------- |
| `Latin`        | English speakers | Pronunciation-aware. Applies haha rules, drops grammatical vowels. For following along in sangat. |
| `LatinScholar` | Scholars         | Mechanical ISO/IAST-like mapping. Every orthographic distinction preserved.                       |
| `Devanagari`   | Hindi readers    | Pure character mapping. No pronunciation rules applied.                                           |

### Feature detection

Detect and remove semantic features in Gurmukhi text. Features are composable — pass any combination.

```rust
use gurmukhi::feature::{remove, vishraams};

// Remove all vishram markers
assert_eq!(remove("ਸਬਦ. ਸਬਦ, ਸਬਦ; ਸਬਦ ॥".into(), vishraams()), "ਸਬਦ ਸਬਦ ਸਬਦ ਸਬਦ ॥");
```

```javascript
import { remove, vishraams, detect } from 'gurmukhi'

remove('ਸਬਦ. ਸਬਦ, ਸਬਦ; ਸਬਦ ॥', vishraams())
// "ਸਬਦ ਸਬਦ ਸਬਦ ਸਬਦ ॥"

// Detect features — returns character positions you can use with string.slice()
const input = 'ਸਬਦ ॥੧॥'
const match = detect(input, ['NumberedEnding'])[0]
// { feature: "NumberedEnding", start: 4, end: 7 }
input.slice(match.start, match.end) // "॥੧॥"
```

#### Feature variants

| Group        | Variants                                                  |
| ------------ | --------------------------------------------------------- |
| Vishrams     | `VishramHeavy` (;) `VishramMedium` (,) `VishramLight` (.) |
| Line endings | `RahaoEnding` `NumberedEnding` `BareEnding`               |
| Vowels       | `VowelSign` `VowelCarrier`                                |
| Modifiers    | `Nukta` `Adhak` `Nasal` `Accent` `Visarga`                |

#### Line classification

Independent facts about a line, each answering one question. None implies or excludes another, and none says how anything should render — the size a heading takes is the app's composition decision, not this crate's. The rules and the corpus measurements behind them are in [`docs/requirements/display-controls.md#titles`](../../docs/requirements/display-controls.md#titles).

| Function | Answers | How |
| --- | --- | --- |
| `is_heading(line)` | Does this line name a division rather than read as verse? | Structure (closes with `॥`, no trailing number) **and** a curated marker word or a short-numbered-marker shape. Structure alone over-fires on interior pauri and chhand lines. |
| `is_moolmantar(line)` | Is this the mool mantar? | Exact lookup, vishraam marks stripped before comparing. Excludes the shorter "chhota" forms. |
| `has_ikoankar(line)` | Does this line carry `ੴ`? | Contains the character. Most lines that do are ordinary headings, not the mool mantar. |
| `is_colophon(line_id)`, `colophon_text(line_id)` | Is this line scripture-adjacent rather than scripture? | Lookup by line id. |

The first three take the line's text; the colophon pair take a line id, since a colophon is identified by which line it is, not by how it reads.

```rust
use gurmukhi::feature::{has_ikoankar, is_heading, is_moolmantar};

assert!(is_heading("ਰਾਗੁ ਗੋਂਡ ਬਾਣੀ ਭਗਤਾ ਕੀ ॥ ਕਬੀਰ ਜੀ ਘਰੁ ੧ ॥".into()));
assert!(is_heading("ੴ ਸਤਿਗੁਰ ਪ੍ਰਸਾਦਿ ॥".into())); // a heading that carries the mangal
assert!(!is_moolmantar("ੴ ਸਤਿਗੁਰ ਪ੍ਰਸਾਦਿ ॥".into())); // the mangal alone is not the mool mantar
assert!(has_ikoankar("ੴ ਸਤਿਗੁਰ ਪ੍ਰਸਾਦਿ ॥".into()));
```

#### Grouping helpers

Instead of remembering individual Feature variants, these functions return preset lists you can pass directly to `detect` or `remove`:

| Helper          | Returns                                       |
| --------------- | --------------------------------------------- |
| `vishraams()`   | `[VishramLight, VishramMedium, VishramHeavy]` |
| `lineEndings()` | `[RahaoEnding, NumberedEnding, BareEnding]`   |
| `vowels()`      | `[VowelSign, VowelCarrier]`                   |
| `modifiers()`   | `[Nukta, Adhak, Nasal, Accent, Visarga]`      |
| `allFeatures()` | All 13 variants                               |

`featureChars(feature)` returns the actual characters associated with a given Feature variant.

## Naming conventions

| Language                  | Convention   | Example                         |
| ------------------------- | ------------ | ------------------------------- |
| Rust, Python, Ruby        | `snake_case` | `to_ascii`, `normalize_unicode` |
| JavaScript, Kotlin, Swift | `camelCase`  | `toAscii`, `normalizeUnicode`   |

## Migrating from older packages

If you're upgrading from `gurmukhi-utils` (JavaScript v2/v3), `gurmukhiutils` (Python), or `gurmukhi_utils` (Ruby), see [MIGRATING.md](MIGRATING.md) for a full mapping of old functions to new ones.

## Resources

- Unicode [Online Tools](https://unicode.org/resources/online-tools.html)
  - [Unicode Code Converter](https://r12a.github.io/app-conversion/)
  - [Unicode Breaks (Segmentation)](https://util.unicode.org/UnicodeJsps/breaks.jsp)

## Community

The easiest way to communicate is via [GitHub issues](https://github.com/shabados/shabados/issues). Please search for similar issues before opening a new one.

Join us on [Slack](https://chat.shabados.com/).
