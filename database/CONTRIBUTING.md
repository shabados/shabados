# Contributing to Database

> [!NOTE]
> This document is for developers or programmers contributing to the source code of Database.

There are many ways to contribute, beyond writing code or programming, by: logging bugs, reporting issues, and creating suggestions. To do so, please [create a ticket](https://github.com/shabados/database/issues/new/choose) in our issue tracker. See other ways to [Contribute](README.md#Contributing) or give [Feedback](README.md#Feedback).

## Getting Started

You'll need Git + Bun installed on your machine. We recommend using [mise](https://mise.jdx.dev/) to manage Bun versions. Don't forget to install the dependencies by running `bun install`.

> [!TIP]
> If you're using VS Code + forks, you can install the recommended extensions for a better DX.

## Linting + Formatting

We use Biome for linting + formatting. You can run `bun run lint` to check for linting errors. If you'd like to fix linting errors automatically, you can run `bun run format` to format the code.

> [!TIP]
> Using VS Code, you can use the Biome extension to get linting + formatting suggestions. This is included in the recommended extensions. **You must use the pre-release version of the Biome extension!**

## Source Data

Source data is stored in the `collections` as a series of JSON files conforming to schemas. See [Collections](docs/collections.md) for more information.

You can validate the collection data by running `bun run collections:validate`.

## Commit Messages

We use [Conventional Commits](https://www.conventionalcommits.org/) for commit messages. This helps us generate changelogs + auto-update the database. We use `commitlint` to enforce this as a git hook.

A commit that only moves, merges, or normalises entries in `collections` — no code change alongside it — uses the `data:` type, e.g. `data: merge KJ2 into 2DH`. Code changes to this package still use `feat`/`fix`/`docs`/`chore` as usual. Normalising still needs [a citation](#citing-a-data-change).

## Citing a data change

Every data change needs a citation from the source our data links to. That covers Gurbani,
vishraams, translations, transliterations, glosses, and who an author is or how their name is
written. There is no exception for an obvious misspelling: the slip may be in the source, and
only the source can tell us.

1. Find the asset. Each entry in a line names one or more under `assets`, and each has a file
   in `collections/assets` that says which publication and edition it is. If an entry names
   several, check every one, or split the entry. If the file doesn't say which edition, that
   has to be settled first.
2. Read the page in that same edition. Another edition, even by the same translator, doesn't
   count, because its wording can differ. Text made from a scan has its own mistakes, so look
   at the page itself.
3. Put the citation in the commit message, with the page number, in the
   [format the README uses](README.md#gurbani-and-panthic-compositions).
   [This commit](https://github.com/shabados/shabados/commit/1da7d74fc2) is an example. Name
   the asset's ID in the pull request, so the reviewer can compare the two.

If you can't read that edition, or nothing is linked, leave the data as it is. Say on the
issue where you looked and what is missing.

Only a change that leaves what the data says alone has nothing to cite: renaming a key, moving
whole lines between line groups, or merging identical entries. Say in the pull request how you
know nothing else changed. Attaching a translation to a different line, changing an author or
normalising text all change what the data says, so they need a citation.

## Thank you

Your contributions to open source, large or small, make great projects like this possible. Thank you for taking the time to participate in this project.
