# Gurmukhi for React Native

Convert, transcribe, normalize, and analyze Gurmukhi text in React Native apps.

It has the same functions and types as [`gurmukhi`](https://www.npmjs.com/package/gurmukhi), which is for Node, Bun, and browsers. That one runs WASM, which React Native can't, so this one carries the compiled Rust library for iOS and Android.

> Nobody has run this in an app yet. If you do, please [tell us how it went](https://github.com/shabados/shabados/issues).

## Install

```shell
npm i react-native-gurmukhi
```

Needs React Native's new architecture, the default since 0.76. It has native code, so rebuild the app after installing. It can't run in Expo Go.

## Usage

```javascript
import { toUnicode, transcribe } from 'react-native-gurmukhi'

toUnicode('gurU', 'SantLipi') // "ਗੁਰੂ"
transcribe('ਸੁਤੁ', 'Latin') // "sut"
```

Every function: [packages/gurmukhi in shabados/shabados](https://github.com/shabados/shabados/tree/main/packages/gurmukhi)
