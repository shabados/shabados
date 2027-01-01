// Runs the README's examples through the package's own entry point, as an app would.
import { strict as assert } from "node:assert";
import { readFileSync } from "node:fs";
import { detect, remove, toAscii, toUnicode, transcribe, vishraams } from "gurmukhi";

assert.equal(toAscii("ਗੁਰੂ"), "gurU");
assert.equal(toUnicode("gurU", "SantLipi"), "ਗੁਰੂ");

assert.equal(transcribe("ਸੁਤੁ", "Latin"), "sut");
assert.equal(transcribe("ਸੁਤੁ", "LatinScholar"), "sutu");
assert.equal(transcribe("ਕ", "Devanagari"), "क");

assert.equal(remove("ਸਬਦ. ਸਬਦ, ਸਬਦ; ਸਬਦ ॥", vishraams()), "ਸਬਦ ਸਬਦ ਸਬਦ ਸਬਦ ॥");

const input = "ਸਬਦ ॥੧॥";
const match = detect(input, ["NumberedEnding"])[0];
assert.deepEqual(match, { feature: "NumberedEnding", start: 4, end: 7 });
assert.equal(input.slice(match.start, match.end), "॥੧॥");

// React Native has an entry point of its own, written by hand, so it can fall behind.
const wasm = Object.keys(await import("gurmukhi"));
const entry = import.meta.resolve("gurmukhi");
const reactNative = readFileSync(new URL("../../src/index.rn.ts", entry), "utf8");
const missing = wasm.filter((name) => !reactNative.includes(`export const ${name} =`));
assert.deepEqual(missing, [], "missing from src/index.rn.ts");

console.log("PASS: JS WASM");
