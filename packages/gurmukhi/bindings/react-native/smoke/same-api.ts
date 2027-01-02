// The React Native entry point is written by hand, so it can fall behind. It must export
// what the gurmukhi package does, so an app and a website can share code.
import { strict as assert } from "node:assert";
import { readFileSync } from "node:fs";

const read = (path: string) => readFileSync(new URL(path, import.meta.url), "utf8");
const reactNative = read("../src/index.ts");
const wasmTypes = read("../../javascript/generated/wasm/gurmukhi.d.ts");

const functions = Object.keys(await import("../../javascript/generated/wasm/gurmukhi.js"));
assert.ok(functions.length > 0);
assert.deepEqual(
  functions.filter((name) => !reactNative.includes(`export const ${name} =`)),
  [],
  "missing from src/index.ts",
);

// The values of each type such as Script, by name.
const unions = (source: string) =>
  Object.fromEntries(
    [...source.matchAll(/^export type (\w+) =([^;]+);/gm)].map(([, name, values]) => [
      name,
      [...values.matchAll(/'(\w+)'/g)].map(([, value]) => value).sort(),
    ]),
  );
assert.ok(Object.keys(unions(wasmTypes)).length > 0);
assert.deepEqual(unions(reactNative), unions(wasmTypes), "src/index.ts has other values");

console.log("PASS: React Native has the same functions and values");
