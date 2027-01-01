# Requirements

What the app should do, as thought through before [how we work](../how-we-work.md).
**Raw material, not constraints, until we review it together**
([more](../how-we-work.md#existing-material)). This holds for every page here, however firmly
it is worded:

- Use what helps. If you build against a page, or contrary to it, say so in the pull request.
- Don't stop for an open question, unless it is about how Gurbani is structured. Those you
  ask ([hard rules](../../CLAUDE.md#hard-rules)).
- Where the apps already do what a page says, that is shipped behaviour. Respect it.
- One rule here does hold: never call the Sri Guru Granth Sahib a book
  ([why](journeys.md#terminology-that-is-not-negotiable)).

| Document | Covers |
| --- | --- |
| [data-model.md](data-model.md) | Line IDs, sources, assets, containers, variants, identity |
| [corpus.md](corpus.md) | Base + optional packs, remote query, local-content rule |
| [search.md](search.md) | Query modes, match units, tiered ranking, fuzzy matching |
| [navigation.md](navigation.md) | Block structure, keymap, adaptive scope, autoselect |
| [keyboard.md](keyboard.md) | Binding style, when modifiers are correct, focus ownership |
| [connect.md](connect.md) | Host/client roles, discovery, QR, relay, control PIN |
| [journeys.md](journeys.md) | Tabs, journeys as sessions, the timeline, export and sharing |
| [library.md](library.md) | Collections, bookmarks, presets, tracking, scheduling |
| [reading-shell.md](reading-shell.md) | Viewer, the sidebars, Settings, gestures, inactive sessions |
| [display-controls.md](display-controls.md) | Zoom, ratio, weight, width, mode, Variorum fields, presets, appearance |

## Why this is separate from `protocol/`

Two things with different lifetimes:

- **Behavioural requirements** (here) — stable across rewrites; these get re-read
  in ten years by whoever refactors onto whatever is native then.
- **The wire contract** ([`../protocol/`](../protocol/)) — what crosses between
  programs that version independently. Derived from these, and frozen at a release
  boundary because two independently updating programs cannot renegotiate a shape
  mid-conversation.

Payload shapes are **not** authored here. They are inferred during implementation
and then published so every implementer uses the same one.

## How to write in here

- State what must be **observably true**, not how to achieve it. "Exact whole-line
  matches rank above partial matches" is a requirement; "use a CTE with a rank
  column" is not.
- Every requirement must be checkable. If you cannot describe the test, it is not
  finished.
- Undecided domain rules go in an **Open questions** section, explicitly. A
  plausible-looking guess written in the imperative is worse than a question,
  because it will get implemented and then depended on.
- Do not describe v2 behaviour here unless it is also the requirement. v2 is
  catalogued in [`../presenter-capabilities.md`](../presenter-capabilities.md).
