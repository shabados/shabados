# Shabad OS

Shabad OS helps people connect with Gurbani, learn from it, and apply it to their
lives, whoever they are and wherever they are starting from. It is free, open-source
software built by and for the Sikh sangat: Presenter for gurdwaras, livestreams and TV
channels; apps for iOS, Android and the web; and an open database of Sikh scripture and
Panthic texts, with the tools underneath them.

All Shabad OS development happens in this repo.

## How we think

- **[Direction](docs/direction.md):** what Shabad OS is for, who it serves first, and
  where it is going.
- **[How we work](docs/how-we-work.md):** agents do the work, the maintainers keep the
  judgement, and every change comes with proof.

### Principles

These sit under every decision. Each one has its reason, because a rule without a
reason gets bent the first time it is inconvenient.

1. **Build for the people using the apps, not for our convenience.** Code is cheap
   now, so we choose what is best for the user even when it is more work.
2. **Taste and craft.** We are opinionated, and we care that things feel right and
   just work. That is the magic, and it is what people remember.
3. **Start from the beginning.** Most Gurbani apps assume you already know enough. We
   make sure someone new to Gurbani, or to apps like ours, can find their feet.
4. **Our attention is the scarce thing.** Everything is designed so a little of our
   time goes a long way: digests instead of dashboards, proof instead of manual
   testing.
5. **Nothing waits on us unless it has to.** If a choice is easy to undo, an agent
   makes it and says so. If it isn't, the agent holds only that part and keeps
   working on the rest.
6. **Say it once, write it down, let the agent apply it.** A rule written down is
   followed every time. A rule only said out loud is forgotten by the next session.
7. **Proof, not promises.** Every change shows it works, with screenshots, videos
   and test results, because Shabad OS runs in front of the sangat.
8. **Offline first, online as an extra.** Every app works fully without a
   connection. Online features add to it; they are never required.
9. **Gurbani only from the database.** Nothing we make ever writes, "fixes" or
   paraphrases Gurbani. That matters more now that AI tools make up quotes.
10. **Requests are signals, not specs.** When someone asks for a feature, we look for
    the need underneath and the best way to meet it, rather than just adding what was
    asked.
11. **Use proven tools rather than building our own.** Only a major dependency needs a
    conversation.
12. **Experiment, and don't write everything down.** If an idea matters, it will come
    up again.

## What's here

| Path | What it is |
| --- | --- |
| `apps/presenter` | Presenter, in gurdwaras worldwide |
| `apps/ios`, `apps/android` | The mobile apps |
| `apps/web` | The website and web app |
| `packages/gurmukhi` | Gurmukhi text processing: pauses, larivaar, pronunciation, line types |
| `packages/design` | Colours, type and icons, generated into each app |
| `packages/sant-lipi`, `packages/sant-lipi-flex` | The Gurmukhi fonts |
| `database` | The corpus of Sikh scripture and Panthic texts, and its schema |
| `projects/library` | A desktop tool for the database's review of scanned pages |
| `experiments` | Spikes and prototypes. Nothing we ship depends on them |
| `docs/` | Direction, how we work, and the product material under review |

Building the apps: [`apps/README.md`](apps/README.md). Contributing to the database:
[`database/CONTRIBUTING.md`](database/CONTRIBUTING.md). Repo layout and build
conventions: [`docs/architecture/README.md`](docs/architecture/README.md).

## Getting started

```shell
git clone --filter=blob:none https://github.com/shabados/shabados.git
cd shabados
mise install
bun install
```

`apps/presenter` is npm-managed, not a bun workspace member — `cd apps/presenter && npm install` (see its own `CONTRIBUTING.md`) separately; root `bun install` doesn't cover it.

`--filter=blob:none` fetches history without downloading every historical blob up front — worth it here since some components carry deep history. If you don't touch `database/`, skip its 600MB+ `collections/` corpus (154k JSON files) with sparse-checkout:

```shell
git sparse-checkout set --no-cone '/*' '!database/collections'
```

Run this after cloning (or after `git clone --no-checkout` + `git sparse-checkout init --no-cone`, if you also want to avoid ever fetching those blobs).

## Links

- [shabados.com](https://www.shabados.com/) — the project's home
- [Docs](https://shabados.com/docs) — guides, API reference
- [Slack](https://chat.shabados.com/) — community chat
- [Instagram](https://www.instagram.com/shabad_os/) · [Twitter/X](https://twitter.com/shabad_os/)

## License

Code is [MIT licensed](LICENSE) unless a package states otherwise (`packages/gurmukhi`, `database`) — check each package's own `LICENSE`/`LICENSE.md`. Gurbani and Panthic text under `database/collections` follows a separate notice in [`database/README.md`](database/README.md#gurbani-and-panthic-compositions): public domain, but derogatory alteration of the source text is not.
