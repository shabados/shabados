// The React Native entry point is written by hand, so it can fall behind. It must export
// what the gurmukhi package does, so an app and a website can share code.
import { strict as assert } from "node:assert";
import { readFileSync } from "node:fs";

const wasm = Object.keys(await import("../../javascript/generated/wasm/gurmukhi.js"));
const reactNative = readFileSync(new URL("../src/index.ts", import.meta.url), "utf8");
const missing = wasm.filter((name) => !reactNative.includes(`export const ${name} =`));
assert.ok(wasm.length > 0);
assert.deepEqual(missing, [], "missing from src/index.ts");

console.log("PASS: React Native has every function");
