---
name: release-ios
description: Release the iOS app to TestFlight or the App Store. Use for version and build numbers, archiving, signing, screenshots, and App Store Connect.
---

# Releasing the iOS app

What is the same for both stores is in [apps/README.md](../../../apps/README.md#store-identity).
Uploading needs a person signed in to Xcode with an Admin account.

## Steps

1. **Rebuild `packages/gurmukhi`** from a real terminal:
   `cd packages/gurmukhi && mise run apple`. `apps/build.sh` only builds it when the
   xcframework is missing, not when it is out of date. A stale one fails to compile
   once the app calls a function added since, or silently ships old behaviour.
2. **Bump the version and build number** (see [Versions](#versions)).
3. **Check for warnings, and deal with each one before archiving.** A warning is
   how the blank controls button was found, after it had been showing for weeks.
   Look in three places:
   - the output of `./apps/build.sh ios` (the icon generator prints `WARNING:` for a
     Lucide icon with no imageset — it draws blank);
   - Xcode's issue navigator (⌘5, or click the ⚠ count in the toolbar) after a
     build;
   - the run console (⇧⌘C) while using the app on a device — e.g. `No symbol named
     '…' found in system symbol set` is a blank icon.
4. In Xcode, sign in under Settings → Apple Accounts with an Admin's Apple Account.
   Then choose *Any iOS Device* as the destination, and Product → Archive.
5. In the Organizer that opens: Distribute App → App Store Connect → Upload.
6. Wait for processing (about 10–30 minutes). The processed build also goes to
   TestFlight's internal group automatically ("ready to test" email). Installing it
   from TestFlight is the last check on the exact binary App Review will see.
7. In App Store Connect, open the version in *Prepare for Submission*, select the
   build, and Add for Review. Its version must equal `MARKETING_VERSION`.

**Screenshots** (first done 2026-10-11, designed outside the repo in AppLaunchpad).
The upload slots take exact sizes only. The iPhone slot on the version page is the
6.1"/6.3" one: **1206 × 2622** or 1179 × 2556. The iPad slot is 13": **2048 × 2732**
or 2064 × 2752, and must show the app running on an iPad. Larger iPhone exports
(1290 × 2796) are rejected there; convert them from a real terminal:

```
mkdir -p out && for f in *.jpg; do sips --resampleHeight 2622 "$f" --out "out/$f" && sips --cropToHeightWidth 2622 1206 "out/$f"; done
```

That trims about 2 px per side, since the shapes differ slightly. Watch and iPhone
Duo slots can stay empty.

`ITSAppUsesNonExemptEncryption = NO` is set, so uploads skip the export-compliance
question. That is true while the app makes no network connections. Revisit it when
anything networked lands.

`ShabadOS/PrivacyInfo.xcprivacy` declares the one "required reason" API the app uses
(UserDefaults, via `@AppStorage`) and no collected data. Keep it in step with the
App Privacy answers in App Store Connect (**Data Not Collected**).

## Versions

`MARKETING_VERSION` is what users see; `CURRENT_PROJECT_VERSION` (the build number)
is a counter App Store Connect uses to tell uploads apart. Both are in
`project.pbxproj`, which cannot hold a comment Xcode will keep, so the reasoning is
here:

- **Started at `0.3.0` (72).** The legacy app's TestFlight builds reached `0.2.0`
  build 71. App Store Connect rejects a version that is not higher than one it has
  approved, and a build number already used under the same version. Continuing from
  there avoids both, and `0.3.0` is also Android's first production version.
- **Every upload needs a higher build number**; every App Store release a higher
  version. Bump them in Xcode (target → General → Identity) or in both build
  configurations of `project.pbxproj`.
- **The last upload was 0.4.0 (73)**, on 2026-11-11, so the next needs build 74 or higher.
  Update this line with each upload.
- The version in App Store Connect's *Prepare for Submission* entry must equal
  `MARKETING_VERSION`, or the uploaded build cannot be selected for it.

## Signing

Signing is Xcode's **automatic signing with a cloud-managed distribution
certificate**. The certificate that proves a build came from this team stays with
Apple, and Xcode signs with it on behalf of whoever is signed in. There is no key
file or password to keep, unlike Android's upload keystore. Being able to release
comes down to holding the right role in the team.

| | |
| --- | --- |
| Team ID | `VN2W54FQE6`, set in `project.pbxproj`. Not a secret: it is in every signed build |
| Team name | "Shabad OS Team" in App Store Connect; Xcode lists it by its entity name, "Bhajneet Kohli" |
| Enrolled as | Organization |
| Membership renews | 2027-03-08 — if it lapses, the app is removed from sale |

**Custody.** Uploading with a cloud-managed certificate needs the **Admin** (or
Account Holder) role. @bhajneet and @harjot1singh hold Admin. To release, ask one of
them for access, or for the Admin role. The **Account Holder** is the Apple Account
team@shabados.com, held by @bhajneet and @harjot1singh. It is the only account that
can renew the membership and accept Apple's updated agreements. Until a new
agreement is accepted, Certificates, Identifiers & Profiles is locked for everyone
(last accepted 2026-10-10). Sign in to Xcode with a personal Admin account, not this
one. That keeps the team's most powerful account off build machines, and the
procedure is then the same for every Admin.

**Certificate names.** A certificate is labelled with the developer-profile name of
whoever's Xcode created it, not with the team. Only the team sees it; customers
never do. Archives are signed with the *Development* certificate and re-signed with
the cloud-managed *Distribution* one at upload, so revoking a development
certificate never affects a released build.

## The listing

| | |
| --- | --- |
| Bundle id | `com.shabados.app` |
| Display name | Shabad OS |
| Icon | `brand/assets/lotus.svg`, via the legacy app's 1024px export |
| App Privacy | **Data Not Collected** — true: no network, no SDKs |
| Listing | Name "Shabad OS"; categories Reference, then Education; age rating 4+; primary language English (U.S.); support URL <https://www.shabados.com/support/> |
| Seller | **"Bhajneet Kohli"** — see below |
| EU (Digital Services Act) | Declared **not a trader**, so no address or phone is shown on EU product pages |
| Orientations | iPad: all four (Apple requires it for Split View and resizable windows; Xcode warns without it). iPhone: portrait and both landscapes, Xcode's default — Face ID iPhones never turn upside-down whatever the app allows |

**The seller name is the membership's entity name**, not anything in Xcode or App
Store Connect, and it is shown on every one of the team's apps. The entity is
"Bhajneet Kohli" although the team is enrolled as an Organization. Shabad OS is a
registered 501(c)(3), so the name can become "Shabad OS": developer.apple.com →
Membership details → *Update your information*, with the legal name exactly as the
IRS has it and a D-U-N-S number in that name. Approval renames the seller on every
live app, with no resubmission; it also resets `identifierForVendor`, which this
app does not use. Not yet requested as of 2026-10-11. Apple also offers nonprofits a
fee waiver, worth asking for at the same time.

App Store Connect app id `1510358282`. It had never been released to the App
Store before this app: the legacy Expo app reached TestFlight only (versions
0.1.0–0.2.0, builds up to 71, all expired), so replacing it stranded no users. The
legacy beta-channel listing, *Shabad OS (Next)* (`6497795055`,
`com.shabados.next.app`), was likewise never released and is unused.
