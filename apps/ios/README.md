# Shabad OS for iOS

What both apps share is in [apps/README.md](../README.md). Before changing how the reader,
the shell or the bar behaves, read that part of [FINDINGS.md](FINDINGS.md): much of what
looks odd in the code is there because the obvious way failed on a device.

```
./apps/build.sh ios --run          # build, boot a Simulator, install, launch
./apps/build.sh ios                # build only
open apps/ios/ShabadOS.xcodeproj   # then ⌘R
```

- **New files need no project edit.** The project picks up any `.swift` file under
  `ShabadOS/`.
- **Simulator builds are Apple Silicon only.** The gurmukhi xcframework has no Intel
  slice, so the project sets `EXCLUDED_ARCHS[sdk=iphonesimulator*] = x86_64`. Without it,
  a build for "any iOS Simulator" fails to link. To support Intel Macs, add
  `x86_64-apple-ios` to the gurmukhi Apple build rather than removing the setting.
- **`Resources/banis.json` is generated** by `bun run database:export-bundled` in
  `database/`. Never edit it by hand.
- **`NSLocalNetworkUsageDescription` is left out on purpose.** Connecting to Presenter will
  need it, but asking for a permission before a feature uses it invites review questions.
- **There are no automated tests yet.** Prove a change with the `run-app` skill.
