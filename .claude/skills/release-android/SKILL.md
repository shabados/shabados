---
name: release-android
description: Release the Android app to Google Play. Use for version codes, signing and the upload key, the Play listing, and its graphics.
---

# Releasing the Android app

What is the same for both stores is in [apps/README.md](../../../apps/README.md#store-identity).

## Before submitting

1. **Signing** — see [Signing](#signing). Without the upload key, release builds
   are unsigned.
2. **Bump `versionCode`** on every upload. Play rejects any code it has already
   seen; the legacy app's highest was 86 (`0.2.0`), so this app starts at 87
   (`0.3.0`). 87 was built from `7e36a29c96` and released to internal testing on
   2026-11-03, then sent for Production review. The next upload must be 88 or higher.
   Play allows one draft per track: a leftover draft (73 sat in Production) greys
   out "Promote release" until it is discarded.
3. **A proper adaptive-icon foreground.** The current one insets the square 1024px
   icon into the safe zone over an approximated gradient, which works but has a
   faint seam. The right fix is a transparent-background lotus exported from
   `brand/assets/lotus.svg`.
4. **Confirm `targetSdk 36` is still current** — Play's target-API requirement is
   the actual deprecation pressure here.
5. **Rebuild `packages/gurmukhi`**: `cd packages/gurmukhi && mise run android`.
   `apps/build.sh` only builds it when it is missing, not when it is out of date.
6. **Build the bundle Play takes**: `cd apps/android && ./gradlew bundleRelease`.
7. **Try a release build on a phone**, because it can crash where a debug build doesn't.
   `./apps/build.sh android release` makes the APK
   ([why, and how to install it](../../../apps/android/FINDINGS.md#speed-and-release-builds)).

## Signing

Play App Signing is on: Google holds the key that signs what users install. We
hold only the **upload key**, which proves an upload came from us. Play rejects
any upload signed with a different key.

The upload key is `shabados-upload.jks`, alias `upload`, generated with `keytool`
and registered through Play Console's upload key reset in October 2026. It is not
the legacy Expo app's key: that one was never found in the `shabados` Expo
organization's credentials. Whoever holds the keystore and its password can
release. Keep it in a password manager, never in the repo (`*.jks` is gitignored).

**Custody.** The keystore and its password are held by @bhajneet and @harjot1singh.
To release, ask one of them for access.

To sign, add to `apps/android/local.properties`:

```
upload.storeFile=/absolute/path/to/shabados-upload.jks
upload.storePassword=…
upload.keyAlias=upload
upload.keyPassword=…
```

`app/build.gradle.kts` signs release builds with it when those keys are present.
Confirm with `keytool -printcert -jarfile app/build/outputs/bundle/release/app-release.aab`.
The SHA-1 must be `2E:FB:87:D0:5D:F2:76:77:E9:B8:70:79:9E:FA:91:10:01:69:8C:DE`, as
shown at Play Console → Protected with Play → Play Store protection → *Manage Play
app signing* → upload key certificate.

If the key is lost: generate a new one, export its certificate
(`keytool -export -rfc … -file upload_certificate.pem`), and use *Request upload
key reset* on that same page. Google approves it in a few days, and the new key
works from a date it states.

## The listing

| | |
| --- | --- |
| Application id | `com.shabados.app` |
| Display name | Shabad OS |
| Icon | `brand/assets/lotus.svg`, via the legacy app's 1024px export |
| Data safety | **No data collected** — no permissions, no network, no SDKs |

Play's listing needs graphics that are not in the app bundle. Both were made
2026-11-03 from existing brand images, not drawn fresh:

- **512×512 icon** — the iOS `AppIcon.appiconset/logo.png` (full-bleed, no alpha)
  scaled down. Play rounds the corners itself, so the source must be a full square.
- **1024×500 feature graphic** — `brand/assets/readme/screenshot-youtube-channel-art.png`
  centre-cropped to 2.048:1 and scaled. The wordmark stays centred, so the crop
  keeps all of it.

`sips` cannot write from the agent sandbox (it uses the system temp dir); the
resizes were done with a few lines of Java run on Android Studio's bundled JDK.

**Metadata policy:** Play rejects a listing where any translation's short and full
descriptions are identical ("text spam"). Each translation needs a full
description that says more than the short one, or should be removed so that
language falls back to the default listing.
