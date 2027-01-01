// One release covers every registry, and a version can't be published twice. So before
// anything is, check that release-please moved all of them, and to the version in the tag.
// Prints the version.

const read = (path: string) => Bun.file(`${import.meta.dir}/../${path}`).text()

const places: [path: string, version: RegExp][] = [
  ['Cargo.toml', /^version = "(.+)"/m],
  ['Cargo.lock', /^name = "gurmukhi"\nversion = "(.+)"/m],
  ['bindings/javascript/package.json', /^ {2}"version": "(.+)"/m],
  ['bindings/react-native/package.json', /^ {2}"version": "(.+)"/m],
  ['bindings/python/pyproject.toml', /^version = "(.+)"/m],
  ['bindings/ruby/gurmukhi.gemspec', /spec\.version\s*= '(.+)'/],
  ['bindings/kotlin/build.gradle.kts', /^version = "(.+)"/m],
]

const found = await Promise.all(
  places.map(async ([path, version]) => [path, (await read(path)).match(version)?.[1]] as const),
)

const tag = process.argv[2]
const expected = tag ? tag.replace(/^gurmukhi-v/, '') : found[0][1]
const wrong = found.filter(([, version]) => !version || version !== expected)

if (wrong.length) {
  console.error(`Expected ${expected} everywhere, but found:`)
  for (const [path, version] of wrong) console.error(`  ${path}: ${version ?? 'no version'}`)
  process.exit(1)
}

console.log(expected)
