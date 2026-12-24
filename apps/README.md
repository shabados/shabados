# Shabad OS apps

What is true of both mobile apps, written once. For one platform:

| | Start here | Before changing how it behaves | To release it |
| --- | --- | --- | --- |
| iOS | [ios/README.md](ios/README.md) | [ios/FINDINGS.md](ios/FINDINGS.md) | `release-ios` skill |
| Android | [android/README.md](android/README.md) | [android/FINDINGS.md](android/FINDINGS.md) | `release-android` skill |

To run an app, or show that a change works, use the `run-app` skill. What is built where
is in [docs/parity.md](../docs/parity.md).

## Running

```
./apps/build.sh                    # build both, debug
./apps/build.sh ios --run          # build + boot Simulator + install + launch
./apps/build.sh android --run      # same, emulator
```

It needs to write outside the project (`~/.gradle`, Xcode's caches, `~/.cargo`), so a
sandboxed shell stops it, and it says so.

## What is shared, and how

There is no shared core (ADR-0010 undecided), so anything both apps must agree on
is **generated from one source** rather than written twice:

| Source | Generator | Emits |
| --- | --- | --- |
| `packages/design/tokens.md` | `packages/design/scripts/generate-tokens.mjs` | `DesignTokens.swift`, `DesignTokens.kt`, `values/design_tokens.xml`, `values-night/design_tokens.xml` |
| `packages/design/icons.md` | `packages/design/scripts/generate-icons.mjs` | `AppIcons.swift`, `AppIcons.kt` |
| `database/collections` | `database/scripts/export-bundled-banis.ts` | `banis.json` into both apps |

`apps/build.sh` runs all three, so a stale generated file cannot reach a build. Never
edit the outputs — they are overwritten.

## packages/gurmukhi in the apps

**Pauses, larivaar, and pronunciations all come from `packages/gurmukhi`**, which is Rust.
Reimplementing any of it per platform is how two apps end up disagreeing about the same
line.

```
cd packages/gurmukhi && mise run apple     # Swift bindings and the xcframework
cd packages/gurmukhi && mise run android   # Kotlin bindings and a library per ABI
```

- **`apps/build.sh` builds these only when they are missing.** After a change to the
  Rust, run the command yourself, or the app keeps the old behaviour.
- **They are build outputs and are not committed**, so a fresh clone has neither. Without
  them Xcode can't resolve the package, and Gradle fails with "Unresolved reference
  'uniffi'" throughout `Bani.kt`.
- **Android needs setting up once:** `cargo install cargo-ndk`, then install an NDK in
  Android Studio's SDK Manager and set `ANDROID_NDK_HOME` to it.
- **An xcframework, not a plain static library:** iOS device and Simulator are both arm64,
  so one combined file can't tell them apart. `mise run smoke:swift` links the same one,
  so a linking problem shows up there first.
- **Each Apple library is about 40 MB, and that is expected.** The linker keeps only what
  is used. Measure the app before changing build settings to shrink it.

## Generators

**The icon generator fails the build on purpose.** An SF Symbol newer than
`IPHONEOS_DEPLOYMENT_TARGET` renders as *nothing* — no error, no placeholder, a blank
button in front of a congregation. Every symbol's minimum iOS version is recorded in
`packages/design/icons.md` (verified against the system symbol database) and compared against
the target read from the project file. It already caught one: `translate` is iOS 17.4
against a 17.0 target, and now carries a fallback. Its *warnings* — a `Use Lucide`
icon with no iOS imageset (which draws blank), Android drawables not yet imported —
are work not done yet, and do not stop a build; the iOS release steps check for them
before archiving.

**Colour/type values mirror `apps/web/src/global.css`**, which is where the palette
was actually designed (in OKLCH, then converted — the `oklch()` comments there are
the provenance). **The web app is not yet generated from `tokens.md`**, so web and
native can still drift. Closing that is the obvious next improvement: store OKLCH as
the source, compute hex in the generator, and emit web's custom properties too.

Decided: **stay sRGB.** Every colour is well inside the gamut, so P3/HDR buys
nothing visible and costs predictability on unknown projector hardware. OKLCH is
valuable for *authoring*, not output.

Bundled content: the 7 Nitnem banis, ~186 KB, and `SantLipi-VF.ttf` v0.35.0
(OFL-1.1-RFN — bundling unmodified is fine; a *modified* build must be renamed).

## Store identity

Both apps are **`com.shabados.app`**, the id of the app they replaced. **Changing it
publishes a new app and forfeits the listing.**

Both stores say **no data collected**, and it is true: no network, no permissions, no
SDKs. The [privacy policy](https://www.shabados.com/privacy/) says the same. Anything that
changes this has to change all of them in the same release
([ADR-0007](../docs/architecture/decisions/0007-telemetry.md)).

## Toolchain traps

Every Android build failure in this project's history was two independently
versioned pieces disagreeing. iOS has none of this because Apple ships compiler,
SDK, and build system as one versioned unit.

- **AGP declares a minimum Gradle version and enforces it by number**, regardless of
  which APIs it uses. AGP 9.2.1 requires Gradle **≥ 9.4.1**. Inspecting jars for
  missing Gradle classes looks like it should answer this and does not — let the
  sync report the minimum.
- **`libs.versions.toml`'s `kotlin` must equal the Kotlin that AGP embeds.** AGP
  9.2.1's POM depends on `kotlin-gradle-plugin:2.2.10`, so the Compose compiler
  plugin is 2.2.10. Read it from the POM; do not use the latest Kotlin release.
- **No `kotlin-android` plugin.** AGP 9 has Kotlin built in and rejects it. It also
  removed `kotlinOptions` from the android extension with no replacement — Kotlin
  follows `compileOptions`.
- **`compileSdk` is inferred** from the newest installed platform, because minor SDK
  releases exist: `android-36.1` is a different directory from `android-36`, and a
  literal `compileSdk = 36` fails. `targetSdk` is pinned — it changes runtime
  behaviour and must not depend on the build machine.

Two Android Studio suggestions are **deliberately declined**; see
[android/FINDINGS.md](android/FINDINGS.md#versions) before
actioning either.
