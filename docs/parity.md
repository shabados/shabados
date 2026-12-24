# Shell parity

**Feature parity is the target; interaction parity is not**
([ADR-0014](architecture/decisions/0014-one-app-three-shells.md)). This tracks the
first, shell by shell, so an agent can tell in one table whether a requirement is
built anywhere, everywhere, or nowhere — without reading each app's source to find
out. It says what exists in code today, checked against that code. **Not a target
list** — [direction](direction.md) and the issues say what comes next, and a requirement with no ✅ yet is not a bug.

**Update the row in the same pull request that ships or changes it.** A stale ✅ is worse
than a missing one — it tells the next agent a thing works when it does not, and
nothing else catches that.

Legend: ✅ built · — not started · 🚧 partial (say what's missing in the row)

| Feature | Swift (`apps/ios`) | Kotlin (`apps/android`) | Web |
| --- | --- | --- | --- |
| Bani list + reader, plain text | ✅ | ✅ | — |
| Pinch-to-zoom, anchored to the touched line | ✅ | ✅ | — |
| [Heading / colophon / mool mantar typography](requirements/display-controls.md#titles) | ✅ | ✅ | — |
| [Keep-reading continuation](requirements/library.md#continuation-not-configuration) | ✅ | ✅ | — |
| [Tap a line: scroll + highlight](requirements/display-controls.md#tap-a-line) | ✅ | ✅ | — |
| [Opens to the viewer, with a default screen](requirements/reading-shell.md#the-default-screen) | ✅ | ✅ | — |
| [Continue reading](requirements/reading-shell.md#how-long-continue-reading-is-offered) | 🚧 not sehaj paath's two weeks | 🚧 not sehaj paath's two weeks | — |
| [A journey ends after 15 idle minutes](requirements/journeys.md#journeys) | ✅ | ✅ | — |
| [Journeys sidebar](requirements/reading-shell.md#four-surfaces-one-of-them-always-visible) | 🚧 a Nitnem list stands in for journeys | 🚧 a Nitnem list stands in for journeys | — |
| [Controls](requirements/reading-shell.md#controls) and [Settings](requirements/reading-shell.md#settings) | ✅ | ✅ | — |
| [The bar follows the scroll](requirements/reading-shell.md#the-bars-follow-the-scroll) | 🚧 from iOS 27; before that it stays | ✅ | — |
| [The screen stays awake while reading](requirements/reading-shell.md#the-screen-stays-awake-while-content-is-read) | ✅ | ✅ | — |
| [Library](requirements/library.md) | — | — | — |

**Still to decide:** whether Android's icons should follow the text size, as iOS's Lucide
icons do. Android's norm is that they don't.

**Web** means the shell [ADR-0014](architecture/decisions/0014-one-app-three-shells.md)
describes — Windows Store, Flatpak, browser — which hasn't started. The existing `apps/web` is v2 and is out of scope here
until it's replaced.

**Kotlin's reader is a separate implementation, not a port of Swift's** — the two
agree on every row above because each was built against the requirement, and they
differ where the platform does: tap-a-line confirms with Compose's default ripple
rather than Swift's own fade-out highlight, same requirement, different mechanism.
Anything ✅ in one column needs its own implementation in the other, not a
shared-code assumption;
[ADR-0010](architecture/decisions/0010-shared-core-across-platforms.md) (core scope)
is still undecided.
