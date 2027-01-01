#!/usr/bin/env bash
# Installs the packages in out/ the way a user would, and runs their README examples.
# A file rather than a mise task, so it runs on Windows too.
set -euo pipefail
cd "$(dirname "$0")/.."
here=$PWD
# Away from the source tree, so nothing but the installed package can answer.
tmp=$(mktemp -d)
mkdir "$tmp/python" "$tmp/ruby" "$tmp/javascript"

# Each installer picks the package for this machine from all of them, as it will from the
# registry. So this also checks the platform each one is labelled with.
cp bindings/python/smoke_test.py "$tmp/python"
(cd "$tmp/python" && uv run --no-project --no-index --find-links "$here/out" --with gurmukhi python smoke_test.py)

cp bindings/ruby/smoke_test.rb "$tmp/ruby"
export GEM_HOME="$tmp/gems"
gem install ffi --no-document
# RubyGems can't pick from a folder, so ask it which one it would have picked.
gem install --no-document "$(ruby -r rubygems/package \
  -e 'puts Dir["out/*.gem"].find { |gem| Gem::Platform.installable?(Gem::Package.new(gem).spec) }')"
(cd "$tmp/ruby" && ruby smoke_test.rb)

cp bindings/javascript/smoke/wasm.ts "$tmp/javascript"
(cd "$tmp/javascript" && npm init -y >/dev/null && npm pkg set type=module &&
  npm install --omit=peer "$here"/out/gurmukhi-*.tgz && node wasm.ts)

(cd bindings/kotlin && gradle runSmoke -Ppackaged --quiet)
