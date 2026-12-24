# Experiments

Somewhere to try things: spikes, prototypes, a question answered in code. Throwing most
of it away is the point.

Each experiment is one folder with a `README.md` that says, in a few lines:

- **Question:** what we want to find out, and what would settle it.
- **Tried:** what was built, and how to run it.
- **Learned:** the answer, with proof. Written when it ends.

Rules:

- **Nothing we ship depends on an experiment.** `bun run check` fails if it does.
- **It can be rough.** An experiment needs no tests, and Sojhi only checks that it says
  what it is asking. The [hard rules](../CLAUDE.md#hard-rules) still apply, so any
  Gurbani in it comes from the database.
- **It ends.** What was learned moves to the doc that owns that area, and the folder is
  deleted. Git keeps the code. If the idea is worth shipping, it is built properly in
  `apps/`, `packages/` or `projects/`, not moved there.

This repo is public, so an experiment is too. A lasting tool belongs in
[`projects/`](../projects/README.md).
