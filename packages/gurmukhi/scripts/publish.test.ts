// publish.sh can't be tried for real, because nothing it does can be undone. So every tool
// it would publish with is replaced by one that writes down how it was called.
import { afterAll, beforeAll, expect, test } from 'bun:test'
import { chmodSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const root = join(import.meta.dir, '..')
const version = (await Bun.$`bun ${root}/scripts/release-version.ts`.text()).trim()
const signIns = Object.fromEntries(
  [
    'MAVEN_USERNAME',
    'MAVEN_PASSWORD',
    'MAVEN_SIGNING_KEY',
    'MAVEN_SIGNING_PASSWORD',
    'GEM_HOST_API_KEY',
    'CARGO_REGISTRY_TOKEN',
    'ACTIONS_ID_TOKEN_REQUEST_URL',
  ].map((name) => [name, 'not-a-secret']),
)

const gem = `gurmukhi-${version}-x86_64-linux.gem`
const wheel = `gurmukhi-${version}-py3-none-win_amd64.whl`
const published: Record<string, string> = {
  'repo1.maven.org': '<project/>',
  'rubygems.org': JSON.stringify([{ number: version, platform: 'x86_64-linux' }]),
  'pypi.org': JSON.stringify({ releases: { [version]: [{ filename: wheel }] } }),
  'registry.npmjs.org': JSON.stringify({ versions: { [version]: {} } }),
  'index.crates.io': JSON.stringify({ name: 'gurmukhi', vers: version }),
}

let dir: string

const executable = (path: string, text: string) => {
  writeFileSync(path, `#!/usr/bin/env bash\n${text}`)
  chmodSync(path, 0o755)
}

beforeAll(() => {
  dir = mkdtempSync(join(tmpdir(), 'publish-'))
  for (const folder of ['bin', 'scripts', 'out', 'registries', 'bindings/kotlin'])
    mkdirSync(join(dir, folder), { recursive: true })
  writeFileSync(join(dir, 'scripts/publish.sh'), readFileSync(join(root, 'scripts/publish.sh')))
  writeFileSync(join(dir, 'scripts/release-version.ts'), `console.log('${version}')`)
  for (const file of [gem, wheel, `gurmukhi-${version}.tgz`, `react-native-gurmukhi-${version}.tgz`]) writeFileSync(join(dir, 'out', file), '')
  for (const tool of ['gradle', 'gem', 'uv', 'npm', 'cargo'])
    executable(join(dir, 'bin', tool), `echo "${tool} $*" >> "${dir}/calls"\n`)
  // Answers with the file named after the host, or the status the test asks for.
  executable(
    join(dir, 'bin/curl'),
    `while [ $# -gt 1 ]; do [ "$1" = --output ] && out=$2; shift; done
host=\${1#https://}; host=\${host%%/*}
if [ -n "$STATUS" ]; then printf %s "$STATUS"
elif [ -f "${dir}/registries/$host" ]; then cat "${dir}/registries/$host" > "$out"; printf 200
else printf 404; fi\n`,
  )
})

afterAll(() => rmSync(dir, { recursive: true }))

// What npm says about a package that exists, without the version being released.
const earlier = { 'registry.npmjs.org': JSON.stringify({ versions: { '0.0.0': {} } }) }

const publish = (env: Record<string, string>, has: string[] = [], others: Record<string, string> = earlier) => {
  rmSync(join(dir, 'calls'), { force: true })
  for (const host of Object.keys(published)) {
    rmSync(join(dir, 'registries', host), { force: true })
    const answer = has.includes(host) ? published[host] : others[host]
    if (answer) writeFileSync(join(dir, 'registries', host), answer)
  }
  const { exitCode } = Bun.spawnSync(['bash', join(dir, 'scripts/publish.sh')], {
    env: { PATH: `${dir}/bin:${process.env.PATH}`, HOME: process.env.HOME!, ...env },
  })
  const calls = join(dir, 'calls')
  return { exitCode, calls: existsSync(calls) ? readFileSync(calls, 'utf8').trim().split('\n') : [] }
}

const release = { TAG: `gurmukhi-v${version}`, ...signIns }

test('a release goes to every registry', () => {
  expect(publish(release)).toEqual({
    exitCode: 0,
    calls: [
      'gradle publishToMavenCentral',
      `gem push out/${gem}`,
      `uv publish --trusted-publishing always out/${wheel}`,
      `npm publish ./out/gurmukhi-${version}.tgz --access public`,
      `npm publish ./out/react-native-gurmukhi-${version}.tgz --access public`,
      'cargo publish --locked',
    ],
  })
})

test('a second run publishes only what is missing', () => {
  const hosts = Object.keys(published)
  expect(publish(release, hosts)).toEqual({ exitCode: 0, calls: [] })
  expect(publish(release, hosts.slice(0, 4))).toEqual({ exitCode: 0, calls: ['cargo publish --locked'] })
})

test('a dry run publishes nothing, even when signed in everywhere', () => {
  const { exitCode, calls } = publish({ ...release, DRY_RUN: '1' })
  expect(exitCode).toBe(0)
  expect(calls).toHaveLength(4)
  for (const call of calls) expect(call).toEndWith(' --dry-run')
})

test.each(Object.keys(signIns))('without %s, nothing is published', (name) => {
  expect(publish({ ...release, [name]: '' })).toEqual({ exitCode: 1, calls: [] })
})

test('before npm has the packages, nothing is published', () => {
  expect(publish(release, [], {})).toEqual({ exitCode: 1, calls: [] })
})

test('without a tag, nothing is published', () => {
  expect(publish({ ...release, TAG: '' })).toEqual({ exitCode: 1, calls: [] })
})

test('a registry that is down stops the run', () => {
  expect(publish({ ...release, STATUS: '503' })).toEqual({ exitCode: 1, calls: [] })
})
