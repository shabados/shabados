import { expect, test } from 'bun:test'

import {
  commentableLines,
  promptFor,
  type Review,
  reviewFor,
  roundFrom,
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
  expect(posted.body).toContain('`a.ts:10` outside the diff')
  expect(posted.body).toContain('`b.ts` the whole file')
})

test('the verdict follows from whether anything blocks', () => {
  expect(reviewFor(review(), [], 'abc').body).toContain('Would approve')
})

test('no more than five notes', () => {
  const notes = ['1', '2', '3', '4', '5', 'sixth']
  expect(reviewFor(review({ notes }), [], 'abc').body).not.toContain('sixth')
})

test('later rounds look only at what changed since the last review, then stop', () => {
  const ours = (commit_id: string) => ({
    body: reviewFor(review(), [], commit_id).body,
    commit_id,
  })
  const person = { body: 'Looks good', commit_id: 'zzz' }

  expect(roundFrom([person])).toEqual({
    round: 1,
    since: undefined,
    stop: false,
  })
  expect(roundFrom([ours('aaa'), person])).toEqual({
    round: 2,
    since: 'aaa',
    stop: false,
  })
  expect(roundFrom([ours('aaa'), ours('bbb'), ours('ccc')]).stop).toBe(true)

  const ask = { repo: 'o/r', pr: '1', base: 'base', round: 2 }
  expect(promptFor({ ...ask, since: 'aaa' })).toContain('git diff aaa HEAD')
  expect(promptFor(ask)).toContain('git diff base...HEAD')
})
