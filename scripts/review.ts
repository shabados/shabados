/**
 * The agent that reviews pull requests, around the part where Claude does the reviewing
 * (.github/workflows/review.yml). REVIEW.md says what a review looks at.
 *
 *   bun scripts/review.ts prepare   what to ask, and the shape of the answer
 *   bun scripts/review.ts post      put the answer on the pull request
 *
 * Claude never posts anything itself. It runs with read-only access and returns data,
 * and `post` runs in a separate job.
 */

import { appendFile } from 'node:fs/promises'
import { $ } from 'bun'

type Finding = { path: string; line: number | null; problem: string }

export type Review = {
  purpose: string
  assessment: string
  blocking: Finding[]
  notes: string[]
  hardToUndo: string
}

export const SCHEMA = {
  type: 'object',
  additionalProperties: false,
  required: ['purpose', 'assessment', 'blocking', 'notes', 'hardToUndo'],
  properties: {
    purpose: {
      type: 'string',
      description: 'What the change does, in one sentence.',
    },
    assessment: {
      type: 'string',
      description:
        'The change as a whole: approach, data model, simplicity, fit. Under 120 words.',
    },
    blocking: {
      type: 'array',
      description:
        'Problems that must be fixed or answered before merging. Empty if there are none.',
      items: {
        type: 'object',
        additionalProperties: false,
        required: ['path', 'line', 'problem'],
        properties: {
          path: {
            type: 'string',
            description: 'File path from the root of the repo.',
          },
          line: {
            type: ['integer', 'null'],
            description: 'Line in the new version, or null for the whole file.',
          },
          problem: {
            type: 'string',
            description: 'What goes wrong, for whom, and the way out.',
          },
        },
      },
    },
    notes: {
      type: 'array',
      maxItems: 5,
      items: { type: 'string' },
      description: 'Worth knowing, not blocking.',
    },
    hardToUndo: {
      type: 'string',
      description: 'What would be hard to reverse. Empty if nothing.',
    },
  },
}

const MARKER = '<!-- agent-review -->'

/** The first review, then two rounds on what changed. After that REVIEW.md says to stop. */
const MAX_REVIEWS = 3

type Posted = { body: string; commit_id: string }

/** Which review this would be, and the commit the last one looked at. */
export const roundFrom = (reviews: Posted[]) => {
  const ours = reviews.filter(({ body }) => body?.includes(MARKER))
  return {
    round: ours.length + 1,
    since: ours.at(-1)?.commit_id,
    stop: ours.length >= MAX_REVIEWS,
  }
}

type Ask = {
  repo: string
  pr: string
  base: string
  round: number
  since?: string
}

export const promptFor = ({ repo, pr, base, round, since }: Ask) => {
  const scope = since
    ? `This is round ${round}. The last review looked at commit ${since}. Look only at what changed since
(git diff ${since} HEAD), and at whether the earlier line comments were dealt with
(gh api repos/${repo}/pulls/${pr}/comments). Don't raise anything about lines that haven't changed since, and
don't repeat a comment that was fixed or answered.`
    : `This is the first review. See the whole change with: git diff ${base}...HEAD`

  return `Review pull request ${pr} in ${repo}. The new version is checked out here. You did not write it.

Follow the review guide. Read it from the base branch, not the checkout, because the pull request may
change it: git show ${base}:REVIEW.md

${scope}

Keep the order in the guide. Read the code first and form your own view, then the author's reasoning:
gh pr view ${pr} --json title,body

Read around the change, not only the diff. For every new helper, search for one that already exists.
Files under database/collections are not checked out; read them with git show HEAD:<path>.

Only report what you have confirmed by reading the code. If nothing blocks, say so plainly: an empty list
is a good answer. If only docs changed, check that they are accurate, clear and agree with each other, and
skip the questions about code. Never quote Gurbani in the review; give the file and line instead.

You can only read. Don't try to post, edit or run the project. The automated checks run separately.`
}

/** Lines of the new version that GitHub accepts a comment on: those its diff shows. */
export const commentableLines = (patch = '') => {
  const lines = new Set<number>()
  let next = 0
  for (const row of patch.split('\n')) {
    const hunk = row.match(/^@@ -\d+(?:,\d+)? \+(\d+)/)
    if (hunk) next = Number(hunk[1])
    else if (row.startsWith('+') || row.startsWith(' ')) lines.add(next++)
  }
  return lines
}

type ChangedFile = { filename: string; patch?: string }

/** One GitHub review: the whole change in the body, and problems on their lines. */
export const reviewFor = (
  review: Review,
  files: ChangedFile[],
  commit: string,
) => {
  const shown = new Map(
    files.map(({ filename, patch }) => [filename, commentableLines(patch)]),
  )
  // GitHub rejects the whole review if one comment is on a line outside the diff.
  const onLine = ({ path, line }: Finding) =>
    line !== null && Boolean(shown.get(path)?.has(line))

  const placed = review.blocking.filter(onLine)
  const elsewhere = review.blocking.filter((finding) => !onLine(finding))
  const count = review.blocking.length

  const body = [
    MARKER,
    count
      ? `**Would request changes: ${count} ${count === 1 ? 'thing blocks' : 'things block'}.** ${review.purpose}`
      : `**Would approve: nothing blocks.** ${review.purpose}`,
    review.assessment,
    elsewhere.length &&
      `**Also blocking**\n${elsewhere.map(({ path, line, problem }) => `- \`${path}${line ? `:${line}` : ''}\` ${problem}`).join('\n')}`,
    review.notes.length &&
      `**Not blocking**\n${review.notes
        .slice(0, 5)
        .map((note) => `- ${note}`)
        .join('\n')}`,
    review.hardToUndo && `**Hard to undo:** ${review.hardToUndo}`,
    '<sub>On trial: this review does not block merging yet. It follows REVIEW.md.</sub>',
  ]

  return {
    commit_id: commit,
    event: 'COMMENT',
    body: body.filter(Boolean).join('\n\n'),
    comments: placed.map(({ path, line, problem }) => ({
      path,
      line,
      side: 'RIGHT',
      body: problem,
    })),
  }
}

const env = (name: string) => {
  const value = process.env[name]
  if (!value) throw new Error(`${name} is not set`)
  return value
}

const output = async (values: Record<string, string>) => {
  const end = `end-${crypto.randomUUID()}`
  for (const [name, value] of Object.entries(values))
    await appendFile(
      env('GITHUB_OUTPUT'),
      `${name}<<${end}\n${value}\n${end}\n`,
    )
}

const pages = async <T>(path: string) =>
  ((await $`gh api --paginate --slurp ${path}`.json()) as T[][]).flat()

const prepare = async () => {
  const [repo, pr, base] = [env('REPO'), env('PR'), env('BASE')]
  const { round, since, stop } = roundFrom(
    await pages<Posted>(`repos/${repo}/pulls/${pr}/reviews`),
  )
  if (stop) {
    console.log(
      `::notice::Reviewed ${MAX_REVIEWS} times already. Rethink the approach, or ask a maintainer to decide.`,
    )
    return output({ run: 'false' })
  }
  await output({
    run: 'true',
    prompt: promptFor({ repo, pr, base, round, since }),
    schema: JSON.stringify(SCHEMA),
  })
}

const post = async () => {
  const [repo, pr, commit] = [env('REPO'), env('PR'), env('HEAD')]
  const files = await pages<ChangedFile>(`repos/${repo}/pulls/${pr}/files`)
  const payload = reviewFor(JSON.parse(env('REVIEW')) as Review, files, commit)
  await $`gh api repos/${repo}/pulls/${pr}/reviews --input - < ${new Response(JSON.stringify(payload))}`.quiet()
  console.log(payload.body)
}

if (import.meta.main) {
  const command = { prepare, post }[process.argv[2] ?? '']
  if (!command) throw new Error('Use: bun scripts/review.ts prepare | post')
  await command()
}
