import { expect, test } from 'bun:test'
import { existsSync } from 'node:fs'

import { AREAS, areasFor, planFor } from './areas'

const areas = (...files: string[]) => areasFor(files).areas

test('an app change checks only that app', () => {
  expect(areas('apps/ios/ShabadOS/Reader.swift')).toEqual(['ios'])
  expect(areas('apps/web/src/root.tsx')).toEqual(['web'])
})

test('a change to something shared also checks what is built on it', () => {
  expect(areas('packages/gurmukhi/src/lib.rs')).toEqual([
    'gurmukhi',
    'android',
    'ios',
  ])
  expect(areas('packages/design/scripts/generate-icons.mjs')).toEqual([
    'design',
    'android',
    'ios',
  ])
})

test('a corpus change checks the Gurbani bundled in the apps', () => {
  expect(areas('database/collections/banis/JAPJ.toml')).toEqual([
    'database',
    'bundled-gurbani',
  ])
})

test('editing the bundled Gurbani by hand is checked against the database', () => {
  expect(areas('apps/ios/ShabadOS/Resources/banis.json')).toEqual([
    'bundled-gurbani',
    'ios',
  ])
})

test('prose needs no checks, but the design tables are data', () => {
  expect(
    areasFor(['README.md', 'docs/direction.md', 'apps/ios/README.md']),
  ).toEqual({ areas: [], uncovered: [] })
  expect(areas('packages/design/tokens.md')).toEqual([
    'design',
    'android',
    'ios',
  ])
})

test('a file no check covers is named, not passed over', () => {
  expect(areasFor(['apps/presenter/app/index.js'])).toEqual({
    areas: [],
    uncovered: ['apps/presenter/app/index.js'],
  })
})

test('every path and area named here exists', () => {
  for (const { paths, uses = [] } of Object.values(AREAS)) {
    for (const path of paths)
      expect(existsSync(`${import.meta.dir}/../${path}`), path).toBe(true)
    for (const used of uses) expect(Object.keys(AREAS)).toContain(used)
  }
})

test('on GitHub, areas it cannot check yet are named rather than run', () => {
  expect(planFor(['web', 'database', 'gurmukhi', 'ios'])).toEqual({
    matrix: [
      { area: 'web', corpus: false },
      { area: 'database', corpus: true },
    ],
    gurmukhi: true,
    notYet: ['ios'],
  })
})
