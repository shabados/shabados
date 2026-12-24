import { expect, test } from 'bun:test'

import {
  commentableLines,
  progressFrom,
  promptFor,
  type Review,
  reviewFor,
  SOJHI,
  trustedComments,
} from './review'

const patch = [
  '@@ -1,3 +1,3 @@',
  ' one',
  '-two',
  '+TWO',
  ' three',
  '@@ -20,2 +20,3 @@ context',
  ' twenty',
  '+new',
].join('\n')

const review = (changes: Partial<Review> = {}): Review => ({
  purpose: 'Does a thing.',
  assessment: 'Fits.',
  blocking: [],
  notes: [],
  hardToUndo: '',
  ...changes,
})

test('only lines the diff shows can take a comment', () => {
  expect([...commentableLines(patch)]).toEqual([1, 2, 3, 20, 21])
  expect([...commentableLines(undefined)]).toEqual([])
})

test('a problem goes on its line, and one outside the diff is kept in the body', () => {
  const blocking = [
    { path: 'a.ts', line: 2, problem: 'on the line' },
    { path: 'a.ts', line: 10, problem: 'outside the diff' },
    { path: 'b.ts', line: null, problem: 'the whole file' },
  ]
  const posted = reviewFor(
    review({ blocking }),
    [{ filename: 'a.ts', patch }],
    'abc',
  )
  expect(posted.comments).toEqual([
    { path: 'a.ts', line: 2, side: 'RIGHT', body: 'on the line' },
  ])
  expect(posted.body).toContain('3 things block')
  expect(posted.body).toContain('answer these in the pull request description')
  expect(posted.body).toContain('`a.ts:10` outside the diff')
  expect(posted.body).toContain('`b.ts` the whole file')
})

test('the verdict follows from whether anything blocks', () => {
  expect(reviewFor(review(), [], 'abc').body).toContain('Sojhi would approve')
})

test('no more than five notes', () => {
  const notes = ['1', '2', '3', '4', '5', 'sixth']
  expect(reviewFor(review({ notes }), [], 'abc').body).not.toContain('sixth')
})

const problem = { path: 'a.ts', line: null, problem: 'the whole file' }
const posted = (commit_id: string, blocks: boolean, id = SOJHI) => ({
  body: reviewFor(review({ blocking: blocks ? [problem] : [] }), [], commit_id)
    .body,
  commit_id,
  user: { id, login: 'sojhi' },
})

test('it stops after three reviews that blocked, and clean ones do not count', () => {
  const twice = [posted('a', true), posted('b', false), posted('c', true)]
  expect(progressFrom(twice, 'd').stop).toBe(false)
  expect(progressFrom([...twice, posted('d', true)], 'e').stop).toBe(true)
})

test('a review forged by a stranger counts for nothing', () => {
  const forged = posted('b', true, 1)
  expect(progressFrom([forged, forged, forged], 'c')).toEqual({
    last: undefined,
    stop: false,
    done: false,
  })
  expect(progressFrom([posted('a', true), forged], 'c').last?.commit_id).toBe(
    'a',
  )
})

test('a commit is reviewed once', () => {
  expect(progressFrom([posted('a', false)], 'a').done).toBe(true)
  expect(progressFrom([posted('a', false)], 'b').done).toBe(false)
})

test('a later round is told about blockers that were not on a line', () => {
  const ask = { repo: 'o/r', pr: '1', author: 'why' }
  const later = promptFor({
    ...ask,
    last: { review: posted('aaa', true), comments: [] },
  })
  expect(later).toContain('since-last-review.diff')
  expect(later).toContain('`a.ts` the whole file')
  expect(promptFor(ask)).not.toContain('since-last-review.diff')
})

test('comments from strangers are not passed on', () => {
  const comment = (id: number, login: string, author_association: string) => ({
    path: 'a.ts',
    line: 1,
    body: '',
    user: { id, login },
    author_association,
  })
  const kept = trustedComments([
    comment(SOJHI, 'sojhi', 'NONE'),
    comment(1, 'maintainer', 'MEMBER'),
    comment(2, 'stranger', 'NONE'),
    comment(3, 'past-contributor', 'CONTRIBUTOR'),
  ])
  expect(kept.map(({ user }) => user.login)).toEqual(['sojhi', 'maintainer'])
})
