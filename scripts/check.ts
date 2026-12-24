/**
 * Runs the checks for whatever changed, and for whatever is built on it.
 *
 *   bun run check                  what differs from origin/main, uncommitted work included
 *   bun run check web database     only these areas
 *   bun run check --all            every area
 *
 *   --strict   fail when an area cannot run here, instead of listing it. GitHub uses
 *              this: there, a check that did not run must not look like one that passed.
 *
 *   --plan     run nothing, and tell checks.yml which areas to run. SINCE is the commit to
 *              compare with.
 *
 * It never leaves changes behind: a generated file that is out of date is reported and
 * put back as it was.
 */
import { appendFile } from 'node:fs/promises'
import { $ } from 'bun'

import { AREAS, areasFor, type Generated, planFor, type Step } from './areas'

process.chdir(`${import.meta.dir}/..`)

const args = process.argv.slice(2)
const strict = args.includes('--strict')
const all = args.includes('--all')
const plan = args.includes('--plan')
const named = args.filter((arg) => !arg.startsWith('--'))

const unknown = [
  ...named.filter((name) => !(name in AREAS)),
  ...args.filter(
    (arg) =>
      arg.startsWith('--') && !['--strict', '--all', '--plan'].includes(arg),
  ),
]
if (unknown.length) {
  console.error(
    `Unknown: ${unknown.join(', ')}. Areas: ${Object.keys(AREAS).join(', ')}`,
  )
  process.exit(2)
}

const lines = (text: string) => text.split('\n').filter(Boolean)

const changedFiles = async () => {
  const base = (
    await $`git merge-base ${process.env.SINCE || 'origin/main'} HEAD`.text()
  ).trim()
  // --no-renames lists a moved file under its old path too, so the area it left is checked.
  const tracked =
    await $`git -c core.quotePath=false diff --name-only --no-renames ${base}`.text()
  const untracked =
    await $`git -c core.quotePath=false ls-files --others --exclude-standard`.text()
  return [...new Set([...lines(tracked), ...lines(untracked)])]
}

type Outcome = { ok: boolean; output: string }

const exec = async (run: string[], cwd = '.'): Promise<Outcome> => {
  try {
    const child = Bun.spawn(run, {
      cwd,
      stdin: 'ignore',
      stdout: 'pipe',
      stderr: 'pipe',
    })
    const [out, err, code] = await Promise.all([
      new Response(child.stdout).text(),
      new Response(child.stderr).text(),
      child.exited,
    ])
    return { ok: code === 0, output: out + err }
  } catch (error) {
    return { ok: false, output: String(error) }
  }
}

const upToDate = async ({
  run,
  cwd,
  files,
  fix,
}: Generated): Promise<Outcome> => {
  const paths = Array.isArray(files)
    ? files
    : lines(await $`git grep -lF ${files.containing} -- apps`.nothrow().text())
  if (!paths.length)
    return { ok: false, output: 'Found no generated files to compare.' }

  const before = await Promise.all(paths.map((path) => Bun.file(path).bytes()))
  try {
    for (const command of run) {
      const outcome = await exec(command, cwd)
      if (!outcome.ok) return outcome
    }
    const after = await Promise.all(paths.map((path) => Bun.file(path).bytes()))
    const stale = paths.filter(
      (_, index) => !Bun.deepEquals(before[index], after[index]),
    )
    return {
      ok: !stale.length,
      output: `These no longer match what they are generated from:\n  ${stale.join('\n  ')}\nTo update them: ${fix}`,
    }
  } finally {
    await Promise.all(
      paths.map((path, index) => Bun.write(path, before[index]!)),
    )
  }
}

const runStep = (step: Step) =>
  'generated' in step ? upToDate(step.generated) : exec(step.run, step.cwd)

const failed: string[] = []
const notRun: string[] = []

const runArea = async (name: string) => {
  const { steps, requires } = AREAS[name]!
  if (requires && !(await exec(['bash', '-c', requires.try])).ok) {
    notRun.push(`${name}: needs ${requires.missing}`)
    return
  }
  for (const step of steps) {
    const started = performance.now()
    const { ok, output } = await runStep(step)
    const label = `${name}: ${step.name}`
    console.log(
      `${ok ? '✓' : '✗'} ${label} (${((performance.now() - started) / 1000).toFixed(1)}s)`,
    )
    if (ok) continue
    failed.push(label)
    console.log(lines(output).slice(-40).join('\n').replace(/^/gm, '    '))
  }
}

const picked =
  all || named.length
    ? { areas: all ? Object.keys(AREAS) : named, uncovered: [] }
    : areasFor(await changedFiles())

if (plan) {
  const { matrix, gurmukhi, notYet } = planFor(picked.areas)
  if (notYet.length)
    console.log(`::warning::Not checked on GitHub yet: ${notYet.join(', ')}`)
  await appendFile(
    process.env.GITHUB_OUTPUT!,
    `matrix=${JSON.stringify(matrix)}\ngurmukhi=${gurmukhi}\n`,
  )
  console.log(`Areas: ${picked.areas.join(', ') || 'none'}`)
  process.exit(0)
}

console.log(
  picked.areas.length
    ? `Checking ${picked.areas.join(', ')}`
    : 'Nothing that changed has a check.',
)

await Promise.all(
  picked.areas.filter((name) => !AREAS[name]!.last).map(runArea),
)
for (const name of picked.areas.filter((area) => AREAS[area]!.last))
  await runArea(name)

if (notRun.length)
  console.log(`\nNOT CHECKED on this machine:\n  ${notRun.join('\n  ')}`)
if (picked.uncovered.length) {
  const shown = picked.uncovered.slice(0, 10)
  const more = picked.uncovered.length - shown.length
  console.log(
    `\nChanged, but no check covers:\n  ${shown.join('\n  ')}${more ? `\n  and ${more} more` : ''}`,
  )
}
if (failed.length) console.log(`\nFailed:\n  ${failed.join('\n  ')}`)

process.exit(failed.length || (strict && notRun.length) ? 1 : 0)
