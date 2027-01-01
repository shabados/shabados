# Gurmukhi

Convert, transcribe, normalize, and analyze Gurmukhi text.

## Install

Not installable by URL yet: Swift packages install from the root of a git repository, and this one is a folder. On a Mac, run `mise run xcframework` in `packages/gurmukhi`, then add that folder as a local package.

## Usage

```swift
import Gurmukhi

toAscii(input: "ਗੁਰੂ") // "gurU"
toUnicode(input: "gurU", standard: .santLipi) // "ਗੁਰੂ"
```

```swift
transcribe(input: "ਸੁਤੁ", script: .latin)          // "sut"
transcribe(input: "ਸੁਤੁ", script: .latinScholar)  // "sutu"
transcribe(input: "ਕ", script: .devanagari)         // "क"
```

```swift
remove(input: "ਸਬਦ. ਸਬਦ, ਸਬਦ; ਸਬਦ ॥", features: vishraams())
// "ਸਬਦ ਸਬਦ ਸਬਦ ਸਬਦ ॥"

let result = detect(input: "ਸਬਦ ॥੧॥", features: [.numberedEnding])
// [FeatureMatch(feature: .numberedEnding, start: 4, end: 7)]
```

## API

| Function | Description |
| --- | --- |
| `toAscii(input:)` | Unicode Gurmukhi → legacy ASCII encoding |
| `toUnicode(input:standard:)` | ASCII → normalized Unicode Gurmukhi |
| `normalizeUnicode(input:)` | Canonical diacritic ordering, precomposed forms |
| `transcribe(input:script:)` | Gurmukhi → Latin, LatinScholar, or Devanagari |
| `detect(input:features:)` | Find features with character positions |
| `remove(input:features:)` | Strip features from text |
| `featureChars(feature:)` | Characters for a given Feature |
| `vishraams()` `lineEndings()` `vowels()` `modifiers()` `allFeatures()` | Feature grouping helpers |
| `isHeading(input:)` `isMoolmantar(input:)` `hasIkoankar(input:)` | Is this line a heading, is it the mool mantar, does it carry `ੴ` |
| `isColophon(lineId:)` `colophonText(lineId:)` | Is this line id a colophon, and its text |

## Docs

Full documentation, design philosophy, and migration guide: [packages/gurmukhi in shabados/shabados](https://github.com/shabados/shabados/tree/main/packages/gurmukhi)
