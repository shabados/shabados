# Reviewing a change

For whoever reviews a pull request, agent or person. The aim is the simplest solution
that does the job and fits the rest of the codebase. Approve a change once it clearly
leaves things better, even if it isn't perfect.

The worst failure here is wrong Gurbani on a screen. After that: Presenter failing in
front of a sangat, and losing something a person saved.

## Order

1. Read the issue and the code, and form your own view.
2. Then read the author's reasoning. If the code only makes sense with it, the code
   needs to be clearer.
3. **Judge the whole change first.** If the approach is wrong, say so and stop. Notes on
   lines that will be rewritten waste a round.
4. Then go through the lines.

## Questions

1. **Purpose.** Can you say what it does in one sentence, and is that what the issue
   asked for? Nothing extra.
2. **Meaning.** Does the data model say what things really are? Look at it before the
   code, because it shows how well the problem was understood.
   - Each fact has one source of truth. Anything that can be worked out from it is
     worked out, not stored again.
   - Where a copy is needed, for speed or to work offline, it is generated and a check
     keeps it in step.
   - States that make no sense can't be represented.
   - Two things that look alike but mean different things stay separate. A line that
     repeats in a bani is several lines, not one shared
     ([data model](docs/requirements/data-model.md#repeated-lines-keep-distinct-identities)).
3. **Simplicity.** What is the simplest version that would work? If this isn't it,
   describe the simpler one.
   - Complexity is fine when it is needed and contained: you can use the unit without
     knowing how it works, and change its inside without touching its callers.
   - It isn't fine when it spreads: callers must know the internals, one decision lives
     in several places, or there are many small pieces that each do very little.
4. **Coherence.** Does it reuse what is here? Search for every new helper. If it brings a
   second way of doing something, one of the two goes.
5. **Principles.** Does it fit [ours](README.md#principles) and the
   [hard rules](CLAUDE.md#hard-rules)? Could someone new find their way?
6. **Proof.** Would the tests fail without this change? Do the screenshots show what is
   claimed? A removed, skipped or loosened check always blocks unless it is justified.
   A data change that needs [a citation](database/CONTRIBUTING.md#citing-a-data-change) and has
   none always blocks. So does one that names a different edition from the linked asset in
   `database/collections/assets`.
7. **Undoing it.** What would be hard to reverse: stored data, a public API, the schema,
   a major dependency? This decides whether a maintainer needs to see it.

## What to write

Leave one review, with a verdict and two kinds of comment:

- **The summary** is about the change as a whole: the verdict first, then approach, data
  model and fit. Put anything that doesn't block here, five points at most.
- **Line comments** are for problems with a place in the code. Each one blocks, so each
  must be answered: fixed, or closed with a reason.

The verdict is **Request changes** if anything blocks, and **Approve** if not.

You are asked again once the author has finished a turn. Read all of it before judging any
of it: the new code, and every reply. Then settle each thread you started, or say what is
still missing. A good argument settles a problem as well as a fix does.

For a finding to count:

- Give the file and line, and say what goes wrong for whom.
- To ask for more code, name a real situation that breaks without it.
- If it is one case of a pattern, say so once, so every case gets fixed.
- Leave style to the linters. Skip generated files and lockfiles.

After the first review, look only at what changed since. If it isn't settled after two more
rounds, stop: the author rethinks the approach, or a maintainer decides.
