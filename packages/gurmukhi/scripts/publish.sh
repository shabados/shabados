#!/usr/bin/env bash
# Publishes the packages in out/ to every registry. Run by gurmukhi-publish.yml.
#
# A published version can never be replaced, so:
# - DRY_RUN=1 publishes nothing. It says what it would publish, and runs the same command
#   with the tool's own --dry-run, so a wrong argument shows up here and not in a release.
# - It stops before the first registry if it can't sign in to one of them, so a release isn't
#   left half done.
# - It skips what a registry already has, so a run that failed can be run again.
#
# Every registry but Maven Central trusts the workflow itself (trusted publishing), so there
# is no token to keep. npm and uv sign in by themselves; the workflow signs in to RubyGems and
# crates.io, and passes their short-lived tokens on.
set -euo pipefail
cd "$(dirname "$0")/.."

version=$(bun scripts/release-version.ts "${TAG:-}")

if [ -z "${DRY_RUN:-}" ]; then
  : "${TAG:?Publishing needs the release tag}"
  # GitHub sets the last one when the job may ask for an identity (id-token: write).
  for needed in MAVEN_USERNAME MAVEN_PASSWORD MAVEN_SIGNING_KEY MAVEN_SIGNING_PASSWORD \
    GEM_HOST_API_KEY CARGO_REGISTRY_TOKEN ACTIONS_ID_TOKEN_REQUEST_URL; do
    [ -n "${!needed:-}" ] || { echo "$needed is not set, so nothing was published" >&2; exit 1; }
  done
fi

# Prints what is at a URL, or nothing if it isn't there. Any other answer stops the run: a
# registry that is down must not read as one that lacks the version.
fetch() {
  local body status
  body=$(mktemp)
  status=$(curl --silent --show-error --location --retry 3 --user-agent curl \
    --output "$body" --write-out '%{http_code}' "$1")
  case "$status" in
    200) cat "$body" ;;
    404) ;;
    *) echo "$1 answered $status" >&2; return 1 ;;
  esac
}

# publish <what> <1 if the registry has it> <command...>
publish() {
  local what=$1 has=$2
  shift 2
  if [ -n "$has" ]; then
    echo "already there: $what"
  elif [ -n "${DRY_RUN:-}" ]; then
    echo "would publish: $what"
    # RubyGems has no dry run. Cargo's builds the crate from a clean checkout, which
    # pack:rust has done by now.
    case $1 in gem | cargo) ;; *) "$@" --dry-run ;; esac
  else
    echo "publishing: $what"
    "$@"
  fi
}

npm_packages=(gurmukhi react-native-gurmukhi)
if [ -z "${DRY_RUN:-}" ]; then
  # npm can only trust a workflow with a package that exists (CONTRIBUTING.md, Registries).
  for name in "${npm_packages[@]}"; do
    package=$(fetch "https://registry.npmjs.org/$name")
    [ -n "$package" ] || { echo "$name is not on npm yet, so nothing was published" >&2; exit 1; }
  done
fi

# Maven Central first: it checks the most, so it is the likeliest to refuse.
maven() {
  cd bindings/kotlin
  ORG_GRADLE_PROJECT_mavenCentralUsername=${MAVEN_USERNAME:-} \
    ORG_GRADLE_PROJECT_mavenCentralPassword=${MAVEN_PASSWORD:-} \
    ORG_GRADLE_PROJECT_signingInMemoryKey=${MAVEN_SIGNING_KEY:-} \
    ORG_GRADLE_PROJECT_signingInMemoryKeyPassword=${MAVEN_SIGNING_PASSWORD:-} \
    gradle publishToMavenCentral "$@"
  cd ../..
}
pom=$(fetch "https://repo1.maven.org/maven2/com/shabados/gurmukhi/$version/gurmukhi-$version.pom")
publish "Maven Central com.shabados:gurmukhi:$version" "${pom:+1}" maven

gems=$(fetch https://rubygems.org/api/v1/versions/gurmukhi.json)
for gem in out/gurmukhi-"$version"-*.gem; do
  platform=$(basename "$gem" .gem)
  platform=${platform#"gurmukhi-$version-"}
  has=$(jq -r --arg v "$version" --arg p "$platform" \
    '.[] | select(.number == $v and .platform == $p) | 1' <<<"${gems:-[]}")
  publish "RubyGems $(basename "$gem")" "$has" gem push "$gem"
done

# "always" stops with the reason if PyPI doesn't trust this run. A rehearsal isn't trusted.
trusted=(--trusted-publishing always)
[ -z "${DRY_RUN:-}" ] || trusted=()
wheels=$(fetch https://pypi.org/pypi/gurmukhi/json)
for wheel in out/gurmukhi-"$version"-*.whl; do
  file=$(basename "$wheel")
  has=$(jq -r --arg v "$version" --arg f "$file" \
    '.releases[$v] // [] | .[] | select(.filename == $f) | 1' <<<"${wheels:-{\}}")
  publish "PyPI $file" "$has" uv publish ${trusted[@]+"${trusted[@]}"} "$wheel"
done

for name in "${npm_packages[@]}"; do
  package=$(fetch "https://registry.npmjs.org/$name")
  has=$(jq -r --arg v "$version" '.versions[$v] // empty | 1' <<<"${package:-{\}}")
  # The ./ matters: npm reads out/name as a repository on GitHub.
  publish "npm $name@$version" "$has" \
    npm publish "./out/$name-$version.tgz" --access public
done

crates=$(fetch https://index.crates.io/gu/rm/gurmukhi)
has=$(jq -r --arg v "$version" 'select(.vers == $v) | 1' <<<"$crates")
publish "crates.io gurmukhi@$version" "$has" cargo publish --locked
