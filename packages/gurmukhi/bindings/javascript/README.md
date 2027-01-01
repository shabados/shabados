# Gurmukhi

Convert, transcribe, normalize, and analyze Gurmukhi text.

Uses WASM — works in Node, Bun, and browsers.

## Install

```shell
npm i gurmukhi
```

## Usage

```javascript
import { toAscii, toUnicode } from 'gurmukhi'

toAscii('ਗੁਰੂ') // "gurU"
toUnicode('gurU', 'SantLipi') // "ਗੁਰੂ"
```

```javascript
import { transcribe } from 'gurmukhi'

transcribe('ਸੁਤੁ', 'Latin') // "sut"
transcribe('ਸੁਤੁ', 'LatinScholar') // "sutu"
transcribe('ਕ', 'Devanagari') // "क"
```

```javascript
import { remove, vishraams, detect } from 'gurmukhi'

remove('ਸਬਦ. ਸਬਦ, ਸਬਦ; ਸਬਦ ॥', vishraams())
// "ਸਬਦ ਸਬਦ ਸਬਦ ਸਬਦ ॥"

const input = 'ਸਬਦ ॥੧॥'
const match = detect(input, ['NumberedEnding'])[0]
input.slice(match.start, match.end) // "॥੧॥"
```

## API

| Function | Description |
| --- | --- |
| `toAscii(input)` | Unicode Gurmukhi → legacy ASCII encoding |
| `toUnicode(input, standard)` | ASCII → normalized Unicode Gurmukhi |
| `normalizeUnicode(input)` | Canonical diacritic ordering, precomposed forms |
| `transcribe(input, script)` | Gurmukhi → Latin, LatinScholar, or Devanagari |
| `detect(input, features)` | Find features with character positions |
| `remove(input, features)` | Strip features from text |
| `featureChars(feature)` | Characters for a given Feature |
| `vishraams()` `lineEndings()` `vowels()` `modifiers()` `allFeatures()` | Feature grouping helpers |
| `isHeading(input)` `isMoolmantar(input)` `hasIkoankar(input)` | Is this line a heading, is it the mool mantar, does it carry `ੴ` |
| `isColophon(lineId)` `colophonText(lineId)` | Is this line id a colophon, and its text |

## Docs

Full documentation, design philosophy, and migration guide: [packages/gurmukhi in shabados/shabados](https://github.com/shabados/shabados/tree/main/packages/gurmukhi)
