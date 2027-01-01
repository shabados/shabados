# Proof tools for our Rust

**Question:** which machine-checked proof tools, if any, are worth using on our Rust? It
would be settled by pointing each one at the Gurmukhi conversions in `packages/gurmukhi`
and seeing what it can prove about the real code that tests can't already show.

**Answer:** none yet. Use property tests, plus tests that try every short input. They ran on
the real code and found every bug below. No prover could take in `normalize_unicode`,
`to_unicode` or `to_ascii`.

## Tried

Every claim tested comes from the crate's own docs or tests. Nothing here edits the crate,
and no Gurbani is printed: inputs are generated, and shown as code points.

```bash
./setup.sh kani verus
```

```bash
./setup.sh creusot
```

```bash
./run.sh properties
```

`run.sh` also takes `kani`, `kani-real`, `verus` and `creusot`. Versions are pinned in
`setup.sh`, the lockfiles and the `=` versions in each `Cargo.toml`. Linux x86_64 only. The
results are for `packages/gurmukhi` at commit `0699c8401`, on 4 cores and 15 GB. The
property tests and Kani use the crate where it stands, so fixing it changes their results.

| | Version | On the real code? |
| --- | --- | --- |
| proptest and exhaustive tests | 1.12.0 | Yes, all of it |
| Kani | 0.69.0 | One small helper, for one character |
| Verus | 0.2026.12.27.fb52791 | One helper, copied, with one line trusted |
| Creusot | 0.16.0 | No |

## Learned

### What each one showed

**Property and exhaustive tests** call the real functions.

| Claim | Result |
| --- | --- |
| Nothing panics | Holds for every character up to U+FFFF, and for 10,000 random strings of up to 15 characters |
| `normalize_unicode` twice is the same as once | **Fails** |
| `to_unicode` twice is the same as once, both standards | **Fails** |
| The order marks arrive in doesn't matter | Holds for 10,000 random cases |
| The order variation selectors arrive in doesn't matter | **Fails** |
| Sant Lipi keeps the three yayya variants, there and back | Holds for 10,000 random cases |
| `decompose_vowels` reverses the vowel part of normalising | Holds for all nine vowels |

"Every string of up to three characters", from the 87 the code is about, is 666,160 strings
and takes two to four minutes a claim. Within that set it is as good as a proof, and about the real
code. Random testing missed the second bug at 10,000 cases and found it with more, so the
two belong together.

**Kani** tries every value, up to a fixed size.

- `normalize_unicode`: its compiler crashes, because the regex crate uses a thread-local.
  0.68.0, tried once by hand, crashes too, in a different place. A plain `HashMap` sets
  off the same crash.
- `translate_str` with a map that changes nothing: proved not to panic, for any one
  character. This is the real function.
- `replace_str` with one pair, and one character of input: ran out of its 10 GB, and of all
  the memory there was when given no limit.
- `decompose_vowels` with one character, and `build_order_map` and `sort_by_order_map` with
  the crash worked around: no answer in five minutes each.
- **Smallest version it could handle:** a rewrite with fixed arrays and no regexes, hash
  map, joiners, selectors or subjoined letters (`kani/src/model.rs`). It found the second
  bug by itself. With at most one adhak, normalising twice is proved the same as once for
  any six characters, in a little over four minutes. Each extra character costs much more
  than the last.
- **Does that say anything about the real code?** Not by itself. The rewrite and the real
  function agree on all 558,175 strings of up to three characters in its scope, so it is
  good evidence there, and none beyond it. But by then a test has already tried the same
  strings on the real code.

**Verus** proves things for any length, if you write the reasons down.

- `sort_by_order_map`: proved for strings of any length that it keeps every character, puts
  them in order and can't panic. If each character has its own place in the order, then
  arrival order can't matter and sorting twice is the same as once.
- **Does that say anything about the real code?** Yes, about that one helper, with limits.
  It is a copy. Verus has no description of collecting characters into a `String`, so that
  line is trusted. The proof also needed a loop that the real function doesn't have, which
  doesn't change the result. And it trusts Verus's descriptions of `HashMap` and
  `sort_by_key`.
- It proves the helper right **given the right map**. The first bug is that the helper is
  given the wrong one. A proof of a part says nothing about how the parts are joined.
- `replace_str` and `build_order_map`: refused. `str::replace` and once-only cells have no
  description, and neither does regex. We could write those by hand, but would then be
  trusting our own description of a regex engine.

**Creusot** also proves things for any length.

- `sort_by_order_map`: refused, at `str::chars`. Its library has no description of
  `HashMap::get` or `sort_by_key` either.
- **Smallest version it could handle:** our own sort, over pairs of a character and its
  place. Proved to sort and to lose nothing.
- **Does that say anything about the real code?** No. The real code calls the standard
  library's sort.

### Bugs

Reported, not fixed. `properties findings` prints each. **No line in the database is
affected by 1 to 5:** all 130,255 distinct primary lines normalise the same twice as once,
none loses anything to bug 5, and the two lines with selectors side by side already have
them in order. They matter for
text from elsewhere: typed, pasted or imported.

| | Input | What happens | What the code says |
| --- | --- | --- | --- |
| 1 | `normalize_unicode` of FE01 FE00 0A2F | Comes back unchanged | "Sorts variation selectors … into canonical sequence" |
| 2 | `normalize_unicode` of 0A71 0A71 0A02 | Once gives 0A71 0A01, twice gives 0A01 0A71 | "To a canonical form" |
| 3 | `to_unicode`, Sant Lipi, of 0A4D then `X` | Once gives 0A4D 0A2F, twice gives FE00 0A2F | The tests expect three times to equal once |
| 4 | `to_unicode`, Consortium, of 0A70 0A02 200D 0A40 | Once gives 0A70 0A40 0A02, twice gives 0A40 0A02 0A70 | The same |
| 5 | `normalize_unicode` of 0A02 200D 0A40, twice over | One of the two disappears | Only reordering and composing are described |
| 6 | `to_unicode` of `i` then a space, or `i1` | The sihari moves past the space or digit | "Move ASCII sihari before mapping" |

1. `build_order_map` keeps its map in one static, so only the first caller's order is ever
   stored. Marks are sorted first, so selectors are then sorted by the marks' order, which
   has none of them, and stay as they were.
2. Composing 0A71 0A02 into 0A01 happens after sorting, so the result can be out of order.
   This also makes both kinds of `to_unicode` unstable.
3. The virama and yayya only meet once the `X` has been mapped, after the step that looks
   for them.
4. The Consortium replacements run after normalising, and can leave marks out of order.
5. Every copy is removed before sorting, and one is put back.
6. **Probably a bug, but a maintainer should say.** The pattern is `[\a-zA-Z|^&Îîï]`. In a
   regex `\a` is the bell character, so it means everything from U+0007 to `z`, spaces and
   digits included. A backslash looks intended.

**In the Sant Lipi font.** The Unicode layout exists so that text draws properly in Sant Lipi,
so each result was also drawn in version 0.35.0, in Chromium. Apple's and Windows' text
shaping were not checked, and this check is not in `run.sh`.

| | What a reader sees | Where it is tracked |
| --- | --- | --- |
| 1 | The wrong letter: an open-top yayya instead of an open-top half yayya | Fixed in [pull request 62](https://github.com/shabados/shabados/pull/62) |
| 2 | No difference | [Issue 77](https://github.com/shabados/shabados/issues/77) |
| 3 | No difference | [Issue 72](https://github.com/shabados/shabados/issues/72) |
| 4 | The tippi moves | [Issue 73](https://github.com/shabados/shabados/issues/73) |
| 5 | The input already draws wrongly, with dotted circles | [Issue 74](https://github.com/shabados/shabados/issues/74) |
| 6 | After a space, the sihari sits on a dotted circle | [Issue 75](https://github.com/shabados/shabados/issues/75) |

The drawing also showed something none of the tools could. We write a bindi before a bihari as
0A02 200D 0A40, which Chromium draws with a dotted circle. The font's README gives
0A40 0A02 FE00, which draws correctly. 74 database lines use the first form
([issue 76](https://github.com/shabados/shabados/issues/76)).

Not a bug, but worth knowing:

- Converting to ASCII and back changes none of the 130,255 lines. It can lose things
  elsewhere, as `DESIGN.md` says: 0A13 0A3F 0A15 comes back as 0A13 0A15 0A3F.
- Most patterns are compiled again on every call. That is why a short string takes about
  0.3 ms to normalise and 1.3 ms to turn into ASCII.

### Effort and run time

| | To set up | To get a result | To run |
| --- | --- | --- | --- |
| Tests | Nothing beyond Cargo | One file, no changes to the code | About a minute for random; 2 to 4 minutes a claim for exhaustive; 7 for the corpus |
| Kani | Under a minute | Easy to write, but needed a rewrite | 20 seconds to 4 minutes a proof, when it finishes |
| Verus | Under a minute | The most work: several rounds, and about four lines of proof for each line of code | Under 2 seconds |
| Creusot | 10 to 15 minutes, and system packages | Easy for the stand-in | About a minute the first time, then seconds |

## Recommendation

**Use proptest with exhaustive short inputs as the standard for text code, and adopt no
prover now.** Start with `packages/gurmukhi`: add the failing claims above as tests, with
the fixes.

Our text code is strings, regexes and maps, which is where all three provers are weakest,
and the bugs were in how the parts join. This would change for a small piece of the next
Presenter that is plain data, has no strings, and must be right at any size. Try Verus there
first: it is the only one that proved something about our code at any length, and it is quick
to run. Keep that piece free of strings and I/O, which is good design anyway.

## TLA+ or Quint for the next Presenter

An opinion; nothing was built. These check a design, not code.

**Worth it for the part several devices share, and Quint over TLA+.** Two people pressing at
once, a controller that reconnects, a screen that joins late: these go wrong in orders
nobody thinks to test, and a model checker tries the orders.
[docs/protocol](../../docs/protocol/README.md) already states rules it could check, such as
"the projected display only ever shows what the server confirmed".

Both can do it. Quint reads like ordinary typed code, so more of us could review it, and
[quint-connect](https://docs.rs/quint-connect) replays its traces against a Rust
implementation, which answers the usual complaint that the model drifts from the code. It is
young (0.1.2). TLA+ is older and better proven, and is the fallback.

It isn't worth it for one device moving through lines: a Rust enum and property tests cover
that. Write the protocol first. A model of an undecided design checks nothing.
