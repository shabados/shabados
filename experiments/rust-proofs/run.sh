#!/usr/bin/env bash
# Runs one part: run.sh properties | kani | kani-real | verus | creusot
# Each is separate because they don't depend on each other. Some are expected to fail: the
# README says which, and why that is the finding.
set -uo pipefail
cd "$(dirname "$0")"
tools=$PWD/.tools
export PATH=$tools/bin:$PATH KANI_HOME=$tools/kani CREUSOT_DATA_HOME=$tools/creusot

# Kani can take all the memory there is, so it gets 10 GB and five minutes a proof.
kani() { # harness, extra flags
  echo "== $1"
  local limit=${LIMIT:-300} log status
  log=$(mktemp)
  (ulimit -v 10000000 && timeout "$limit" cargo kani "${@:2}" --harness "$1" --exact) >"$log" 2>&1
  status=$?
  if [ $status = 124 ]; then
    echo "gave up after ${limit}s"
  elif grep -qE 'run out of memory|Status: ERROR' "$log"; then
    echo "ran out of memory"
  else
    grep -E '^error: internal|^Failed Checks|^VERIFICATION|^Verification Time' "$log" | cut -c1-160
  fi
  rm "$log"
}

# cargo kani has no --locked, so check first that the lockfile is still what would be used.
kani_locked() { cd kani && cargo metadata --locked --format-version 1 >/dev/null; }

case ${1:-} in
  properties)
    cd properties && cargo build --release --locked || exit
    for part in findings chars random model 'exhaustive 0' 'exhaustive 1' 'exhaustive 2' corpus; do
      echo "== $part"
      # shellcheck disable=SC2086 # "exhaustive 0" is two words
      target/release/properties $part
    done
    ;;
  kani)
    kani_locked || exit
    for h in idempotent_3 idempotent_3_one_adhak idempotent_4_one_adhak idempotent_6_one_adhak; do
      kani model_proofs::$h
    done
    ;;
  kani-real)
    kani_locked || exit
    for h in normalize_one_char translate_one_char replace_one_char decompose_one_char two_maps_unstubbed; do
      kani proofs::$h
    done
    kani proofs::two_maps -Z stubbing
    kani proofs::sort_two -Z stubbing
    ;;
  verus)
    verus=$tools/verus-x86-linux/verus
    echo "== order.rs" && "$verus" verus/order.rs
    echo "== unsupported.rs, which should fail" && "$verus" verus/unsupported.rs
    ;;
  creusot)
    cd creusot
    echo "== the stand-in" && cargo creusot
    echo "== the real function, which should fail" && cargo creusot --only=coma -- --features real
    ;;
  *) sed -n 2,4p "$0" ;;
esac
