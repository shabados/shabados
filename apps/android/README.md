# Shabad OS for Android

What both apps share is in [apps/README.md](../README.md). Before changing how the reader,
the shell or its gestures behave, or any version in the build, look at that part of
[FINDINGS.md](FINDINGS.md) for what has been tried. It is guidance, so check it.

```
./apps/build.sh android --run                        # build, install, launch
./apps/build.sh android                              # build only
cd apps/android && ./gradlew testDebugUnitTest       # the tests, no device needed
```

- **`--run` uses a plugged-in phone if there is one**, and otherwise boots the first
  emulator.
- **Gradle needs the gurmukhi bindings first.** `apps/build.sh` builds them when they are
  missing ([how](../README.md#packagesgurmukhi-in-the-apps)). Android Studio doesn't.
- **`app/src/main/assets/banis.json` is generated** by `bun run database:export-bundled` in
  `database/`. Never edit it by hand.
- **Don't raise versions on their own.** AGP, Gradle and Kotlin have to agree
  ([toolchain traps](../README.md#toolchain-traps)).
