---
name: run-app
description: Run the iOS or Android app and show that a change works. Use before calling any change to apps/ios or apps/android done, and when asked to run, try or screenshot the app.
---

# Running the apps and showing a change works

Done means someone can trust the change without installing it. Say what you couldn't check.

## Run it

- `./apps/build.sh ios --run` or `./apps/build.sh android --run`, from the root of the
  repo. It writes outside the project, so a sandboxed shell stops it.
- If `packages/gurmukhi` or `database/` changed, rebuild what the app takes from them first,
  or you will be looking at the old behaviour: [the bindings](../../../apps/README.md#packagesgurmukhi-in-the-apps),
  [the banis](../../../apps/README.md#what-is-shared-and-how).
- If you have a simulator tool, use it to look at the app and to tap. Don't ask a
  maintainer to look for you.

## Show it

1. Go to what changed, the way a person would. Then try the awkward cases: a long bani, the
   largest text size, dark mode, landscape, and a tablet if the layout changed.
2. Take a screenshot of anything visible, before and after. Record video for anything that
   moves.
3. Read the part of [iOS](../../../apps/ios/FINDINGS.md) or
   [Android](../../../apps/android/FINDINGS.md) findings that covers what you changed. Where
   it lists checks to repeat, repeat them.
4. Put it all in the pull request, with the device and system version.

## Worth knowing

- **Pinching in a simulator** takes a held key: Option on iOS, Ctrl on Android.
- **Judge smoothness on a release build on a real device.** Debug builds judder. For
  Android, measuring is described under
  [Speed and release builds](../../../apps/android/FINDINGS.md#speed-and-release-builds).
- **Android's tests need no device:** `cd apps/android && ./gradlew testDebugUnitTest`.
  `bun apps/android/scripts/check-restore.ts` drives an attached phone through rotation and
  being closed, but is out of date: its Controls steps need rewriting first.
- **iOS has no automated tests yet**, so the screenshots and video are the proof.
- Some feelings can't be checked here, such as a haptic or how a flick settles. Say so.
