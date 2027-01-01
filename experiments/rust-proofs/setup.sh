#!/usr/bin/env bash
# Installs the three proof tools into .tools/, at pinned versions. Linux x86_64 only.
# Needs rustup, git, curl and unzip, and for Creusot: gcc, make, m4, pkg-config, rsync and
# libgmp-dev. opam will try to install what else Creusot needs, so run it where that is fine.
# Kani and Verus take under a minute. Creusot builds an OCaml compiler: about ten minutes.
set -euo pipefail
cd "$(dirname "$0")"
mkdir -p .tools/dl .tools/bin
cd .tools

fetch() { # url, file, sha256
  [ -f "dl/$2" ] || curl -fsSL -o "dl/$2" "$1"
  echo "$3  dl/$2" | sha256sum -c -
}

want=${*:-kani verus creusot}

if [[ " $want " == *" kani "* ]]; then
  bundle=kani-0.69.0-x86_64-unknown-linux-gnu.tar.gz
  fetch "https://github.com/model-checking/kani/releases/download/kani-0.69.0/$bundle" $bundle \
    1e1085ea784c153027bc0160b37fc530efbebad31751158f2a8063684de23e35
  cargo install --locked kani-verifier --version 0.69.0 --root .
  KANI_HOME=$PWD/kani bin/cargo-kani setup --use-local-bundle "$PWD/dl/$bundle"
fi

if [[ " $want " == *" verus "* ]]; then
  fetch 'https://github.com/verus-lang/verus/releases/download/release%2F0.2026.12.27.fb52791/verus-0.2026.12.27.fb52791-x86-linux.zip' verus.zip \
    5ba9497f2f90cf652b3aced4b5cb259cac6345b69f47c4c704c6a8702e78ac75
  unzip -qo dl/verus.zip
  rustup toolchain install 1.100.1 --profile minimal
fi

if [[ " $want " == *" creusot "* ]]; then
  fetch https://github.com/ocaml/opam/releases/download/2.5.0/opam-2.5.0-x86_64-linux opam \
    7aae51da01a66666c8733130852c2c00546eff486effb0999b78145cb75aee74
  install -m 755 dl/opam bin/opam
  export PATH=$PWD/bin:$PATH OPAMROOT=$PWD/opam OPAMROOTISOK=1 OPAMYES=1 OPAMCONFIRMLEVEL=unsafe-yes
  export CREUSOT_DATA_HOME=$PWD/creusot CARGO_INSTALL_ROOT=$PWD
  [ -d opam ] || opam init --bare --disable-sandboxing --no-setup
  [ -d creusot-src ] || git clone -q --depth 1 -b v0.16.0 https://github.com/creusot-rs/creusot creusot-src
  [ "$(git -C creusot-src rev-parse --short=8 HEAD)" = bd2a1c60 ]
  (cd creusot-src && ./INSTALL)
fi
