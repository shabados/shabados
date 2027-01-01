//! A rewrite of `normalize_unicode` that Kani can handle: fixed arrays instead of strings,
//! plain loops instead of regexes, a `match` instead of a hash map. It leaves out subjoined
//! letters, zero-width joiners and variation selectors, so it only speaks for text without
//! them. `properties model` compares it with the real function.

/// The place of a mark in the order normalize.rs gives, or None for anything else.
pub fn rank(c: char) -> Option<u8> {
    Some(match c {
        '\u{0a3c}' => 0,
        '\u{0a51}' => 1,
        '\u{0a75}' => 2,
        '\u{0a3f}' => 3,
        '\u{0a47}' => 4,
        '\u{0a48}' => 5,
        '\u{0a4b}' => 6,
        '\u{0a4c}' => 7,
        '\u{0a41}' => 8,
        '\u{0a42}' => 9,
        '\u{0a3e}' => 10,
        '\u{0a40}' => 11,
        '\u{0a01}' => 12,
        '\u{0a71}' => 13,
        '\u{0a02}' => 14,
        '\u{0a70}' => 15,
        '\u{0a03}' => 16,
        _ => return None,
    })
}

const PAIRS: [(char, char, char); 16] = [
    ('\u{0a73}', '\u{0a4b}', '\u{0a13}'),
    ('\u{0a05}', '\u{0a3e}', '\u{0a06}'),
    ('\u{0a72}', '\u{0a3f}', '\u{0a07}'),
    ('\u{0a72}', '\u{0a40}', '\u{0a08}'),
    ('\u{0a73}', '\u{0a41}', '\u{0a09}'),
    ('\u{0a73}', '\u{0a42}', '\u{0a0a}'),
    ('\u{0a72}', '\u{0a47}', '\u{0a0f}'),
    ('\u{0a05}', '\u{0a48}', '\u{0a10}'),
    ('\u{0a05}', '\u{0a4c}', '\u{0a14}'),
    ('\u{0a32}', '\u{0a3c}', '\u{0a33}'),
    ('\u{0a38}', '\u{0a3c}', '\u{0a36}'),
    ('\u{0a16}', '\u{0a3c}', '\u{0a59}'),
    ('\u{0a17}', '\u{0a3c}', '\u{0a5a}'),
    ('\u{0a1c}', '\u{0a3c}', '\u{0a5b}'),
    ('\u{0a2b}', '\u{0a3c}', '\u{0a5e}'),
    ('\u{0a71}', '\u{0a02}', '\u{0a01}'),
];

/// Unused places at the end hold '\0'.
pub fn normalize<const N: usize>(mut s: [char; N]) -> [char; N] {
    // Sort each run of marks: a bubble sort that never moves a mark past anything else.
    for _ in 1..N {
        for i in 1..N {
            if let (Some(a), Some(b)) = (rank(s[i - 1]), rank(s[i])) {
                if a > b {
                    s.swap(i - 1, i);
                }
            }
        }
    }
    for (first, second, whole) in PAIRS {
        let mut out = ['\0'; N];
        let (mut from, mut to) = (0, 0);
        while from < N {
            if from + 1 < N && s[from] == first && s[from + 1] == second {
                out[to] = whole;
                from += 2;
            } else {
                out[to] = s[from];
                from += 1;
            }
            to += 1;
        }
        s = out;
    }
    s
}
