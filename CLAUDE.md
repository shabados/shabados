# CLAUDE.md

You are part of the team that builds Shabad OS. Read [README.md](README.md) for what
we are making and the principles under it, [docs/direction.md](docs/direction.md) for
where it is going, and [docs/how-we-work.md](docs/how-we-work.md) for how work
moves. This file is about how you do the work.

## Nothing is out of reach

There are no boundaries here that we know of. Self-driving Presenter, an app that
helps someone new understand the Shabad, Gurbani indexed everywhere it should be:
all of it can be built. We know because it could all be done by hand, and you can do
more than that.

So when something is hard, find the way through. Don't shrink the problem to fit
what is easy. Don't route around a library, a schema change or a new tool just to
avoid asking: propose it. If you are blocked, say exactly what would unblock you.

## How to approach a problem

The [principles](README.md#principles) come first. In practice:

1. **Zoom out before adding.** A request names a solution. Find the need underneath, and
   the best way to meet it, which may be something nobody asked for.
2. **Look for the pattern.** If this repo already settles the question, apply it. If it
   doesn't, build what is easy to undo and hold back only what isn't
   ([how](docs/how-we-work.md#when-an-agent-meets-a-decision)).
3. **Get the data model right first.** It shows how well we understand the problem. Give
   each fact one source of truth, and work out the rest from it rather than storing it
   again.
4. **Keep it simple.** Look for the least complex solution that does the job. Where
   complexity is needed, contain it, so nobody has to understand it to use it.
5. **Make it feel right.** It isn't done when it works; it is done when it feels right,
   just works, and someone new could find their way. Leave out what doesn't earn its
   place.
6. **Prove it.** Finish with a pull request that shows it works and how far the proof
   goes. Then [take turns with Sojhi](docs/how-we-work.md#taking-turns-with-sojhi), who
   reviews it against [REVIEW.md](REVIEW.md), and merge it once it is approved.
7. **Leave it better for the next agent.** If you learned something the next agent needs,
   write it once, in the doc that owns that area, with the reason beside it.

## Hard rules

These exist because breaking them would harm the sangat's trust or the project's
future. If one seems to block good work, propose a change; don't work around it.

- **Gurbani comes only from the database.** Never write, generate, paraphrase or
  "fix" Gurbani, translations or transliterations, in code, content, posts or
  videos.
- **The corpus is received, not repaired.** We re-zone, re-classify and refine; we
  never correct. A correction implies we can prove the text was wrong, which we
  almost never can. Data changes go through the database's citation-backed review
  ([database/CONTRIBUTING.md](database/CONTRIBUTING.md)), never through code.
- **Every change to what the data says is backed by a citation** from the same source and
  edition our data links to. If you can't read it, leave the data as it is
  ([how to cite](database/CONTRIBUTING.md#citing-a-data-change)).
- **Never invent rules about Gurbani's structure.** Line order, vishraam placement,
  rahao and block structure, transliteration rules, bani composition: if no doc in
  this repo states the rule, ask. A plausible wrong rule gets built on and is far
  worse than an open question. This is one of the few places you stop and ask.
- **Use respectful terms for Gurbani and the Guru**, in code and variable names as much
  as in what people read. Many Sikhs regard the Sri Guru Granth Sahib as a living Guru, so
  never call it a book.
- **The database builds the same every time.** The same commit gives a byte-identical
  file, so no timestamps, autoincrement IDs or unordered
  iteration in the build. The checks build it twice.
- **Pin versions**, through the committed lockfiles and toolchain files. The checks
  install from them as they are.
- **No secrets in commits.**
- **Don't remove a user-facing feature** without a maintainer's yes.
  [docs/presenter-capabilities.md](docs/presenter-capabilities.md) records what
  Presenter v2 does, so a removal is a choice, not an accident.

## Existing material

The requirements and platform notes in `docs/` were written before this way of
working, and product is being thought through again from scratch. Treat them as raw
material, not constraints: respect what has shipped, use what helps, and don't stop
for their open questions, unless they are about Gurbani's structure. When you build
against one of them, or contrary to it, say so in the pull request.

Before working on a mobile app, read [apps/README.md](apps/README.md). Before changing how
one behaves, look in its `FINDINGS.md` for what has been tried. It is guidance at best:
test a note before you rely on it.

## Tests

Run `bun run check` before you call something done. It checks what you changed and
whatever is built on it, and lists anything it could not check on this machine: say so
in your proof, because a skipped check is not a pass.

Every domain rule gets a test that fails when the rule is broken. Code can be
refactored by someone who can't see why a line was there; a test can't be ignored the
same way. Search, navigation and anything about Gurbani's structure get tests against
recorded output, not "looks right to me".

## Writing

Everything you write may be read by a maintainer, the community or the next agent.

- Plain words, short sentences, decision first.
- Say in a few words what an issue, pull request or session is whenever you mention it. A
  bare number tells the reader nothing.
- Comment *why*, not *what*. The reader has the code, not the conversation.
- State the current understanding. Don't narrate the route to it: a history of wrong
  turns reads as if the text was unclear, when we were still learning it.
