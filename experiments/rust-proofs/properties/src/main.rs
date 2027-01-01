//! The baseline: runs the real crate against what its own docs and tests claim.
//!
//!   findings     the smallest input for each bug, and what comes out
//!   chars        every Unicode character, one at a time
//!   exhaustive   every string of up to three characters the code names
//!   random       proptest, longer strings, shrunk to the smallest failure
//!   model        whether the rewrite Kani proves things about matches the real function
//!   corpus       every line in database/, counts only
//!
//! A claim that fails is reported, not asserted: this is a measurement, and it should
//! keep running after the bugs are fixed.

#[path = "../../kani/src/model.rs"]
mod model;

use std::{collections::BTreeSet, fs, path::Path, sync::Mutex, thread, time::Instant};

use gurmukhi::{
    ascii::to_ascii,
    unicode::{
        UnicodeStandard::{SantLipi, UnicodeConsortium},
        normalize::{decompose_vowels, normalize_unicode},
        to_unicode,
    },
};
use proptest::{
    prelude::*,
    test_runner::{Config, RngAlgorithm, TestError, TestRng, TestRunner},
};

fn sant_lipi(s: String) -> String {
    to_unicode(s, SantLipi)
}
fn consortium(s: String) -> String {
    to_unicode(s, UnicodeConsortium)
}

type Check = (&'static str, fn(&str) -> bool);

fn stable(f: fn(String) -> String, s: &str) -> bool {
    let once = f(s.into());
    f(once.clone()) == once
}

/// normalize_unicode "to a canonical form"; tests/unicode.rs asserts to_unicode three times
/// equals once. to_ascii makes no such claim, so it is only run, to see whether it panics.
const CHECKS: &[Check] = &[
    ("normalize twice = once", |s| stable(normalize_unicode, s)),
    ("to_unicode(SantLipi) twice = once", |s| {
        stable(sant_lipi, s)
    }),
    ("to_unicode(Consortium) twice = once", |s| {
        stable(consortium, s)
    }),
    ("to_ascii does not panic", |s| {
        to_ascii(s.into());
        true
    }),
];

/// The Gurmukhi block and the other characters the three files name.
fn unicode_alphabet() -> Vec<char> {
    let extra = "\u{200c}\u{200d}\u{fe00}\u{fe01}\u{0964}\u{0965}☬ ";
    ('\u{0a01}'..='\u{0a75}')
        .filter(|c| {
            c.is_alphanumeric()
                || "\u{0a3c}\u{0a4d}\u{0a70}\u{0a71}\u{0a01}\u{0a02}\u{0a03}\u{0a51}\u{0a75}"
                    .contains(*c)
        })
        .chain(extra.chars())
        .collect()
}

/// Every character that ASCII_TO_SANT_LIPI_MAP and its replacements take as input.
fn ascii_alphabet() -> Vec<char> {
    (' '..='~')
        .chain("†ü®´¨µæ¡ƒœÍÏÒÚˆ˜§¤çÇ‚ÆØÿŒ‰ÓÔÎïîÅå".chars())
        .collect()
}

fn show(s: &str) -> String {
    let points: Vec<_> = s.chars().map(|c| format!("{:04X}", c as u32)).collect();
    format!("[{}]", points.join(" "))
}

/// Splits the work over four threads; returns how many failed and the shortest failure.
fn sweep<T: Sync>(items: &[T], check: impl Fn(&T) -> bool + Sync) -> (usize, Option<&T>) {
    let failures = Mutex::new(Vec::new());
    thread::scope(|scope| {
        for (n, chunk) in items.chunks(items.len().div_ceil(4)).enumerate() {
            let (failures, check) = (&failures, &check);
            let offset = n * items.len().div_ceil(4);
            scope.spawn(move || {
                for (i, item) in chunk.iter().enumerate() {
                    if !check(item) {
                        failures.lock().unwrap().push(offset + i);
                    }
                }
            });
        }
    });
    let failures = failures.into_inner().unwrap();
    (failures.len(), failures.iter().min().map(|i| &items[*i]))
}

fn report(name: &str, inputs: &[String], check: fn(&str) -> bool) {
    let start = Instant::now();
    let (failed, first) = sweep(inputs, |s| check(s));
    let verdict = match first {
        None => "HOLDS".into(),
        Some(s) => format!("FAILS on {failed}, first {}", show(s)),
    };
    println!(
        "{name}: {verdict} ({} inputs, {:.1?})",
        inputs.len(),
        start.elapsed()
    );
}

fn chars() {
    // Skips what none of the code can tell apart: everything above the variation selectors
    // takes the same default arm. Run with FULL=1 for all 1,112,064.
    let top = if std::env::var("FULL").is_ok() {
        char::MAX
    } else {
        '\u{ffff}'
    };
    let all: Vec<String> = ('\0'..=top).map(String::from).collect();
    for (name, check) in CHECKS {
        report(name, &all, *check);
    }

    let vowels: Vec<String> = "ਆਇਈਉਊਏਐਓਔ".chars().map(String::from).collect();
    report(
        "decompose_vowels reverses the vowel part of normalize",
        &vowels,
        |v| decompose_vowels(v.into()) != v && normalize_unicode(decompose_vowels(v.into())) == v,
    );
}

/// Every string of up to three of these characters.
fn short_strings(alphabet: &[char]) -> Vec<String> {
    let mut all = vec![String::new()];
    let mut last = all.clone();
    for _ in 0..3 {
        last = last
            .iter()
            .flat_map(|s| alphabet.iter().map(move |c| format!("{s}{c}")))
            .collect();
        all.extend(last.iter().cloned());
    }
    all
}

/// Takes the number of one check, 0 to 2, because each needs about a minute and a half.
/// to_ascii is five times slower and makes no claim here, so only `random` runs it.
fn exhaustive() {
    let all = short_strings(&unicode_alphabet());
    let only: Option<usize> = std::env::args().nth(2).map(|n| n.parse().unwrap());
    for (i, (name, check)) in CHECKS[..3].iter().enumerate() {
        if only.is_none_or(|n| n == i) {
            report(name, &all, *check);
        }
    }
}

fn model() {
    let mut alphabet = unicode_alphabet();
    alphabet.retain(|c| !"\u{0a4d}\u{200c}\u{200d}\u{fe00}\u{fe01}".contains(*c));
    report(
        "the model agrees with normalize_unicode",
        &short_strings(&alphabet),
        |s| {
            let mut chars = ['\0'; 3];
            for (i, c) in s.chars().enumerate() {
                chars[i] = c;
            }
            let out = String::from_iter(model::normalize(chars));
            out.trim_end_matches('\0') == normalize_unicode(s.into())
        },
    );
}

fn random() {
    let cases = std::env::var("CASES").map_or(10_000, |n| n.parse().unwrap());
    let run_for =
        |cases: u32, name: &str, strategy: BoxedStrategy<String>, check: fn(&str) -> bool| {
            let start = Instant::now();
            let config = Config {
                cases,
                failure_persistence: None,
                ..Config::default()
            };
            // A fixed seed, so the same commit gives the same answer.
            let rng = TestRng::from_seed(RngAlgorithm::ChaCha, &[7; 32]);
            let result = TestRunner::new_with_rng(config, rng).run(&strategy, |s| {
                prop_assert!(check(&s));
                Ok(())
            });
            let verdict = match result {
                Ok(()) => format!("HOLDS for {cases} cases"),
                Err(TestError::Fail(why, s)) if why.message().contains("check(&s)") => {
                    format!("FAILS, smallest found {}", show(&s))
                }
                Err(other) => format!("PANICS or aborts: {other}"),
            };
            println!("{name}: {verdict} ({:.1?})", start.elapsed());
        };

    let run = |name: &str, strategy, check| run_for(cases, name, strategy, check);

    let text = |alphabet: Vec<char>| {
        let one = prop_oneof![9 => prop::sample::select(alphabet), 1 => any::<char>()];
        prop::collection::vec(one, 0..16)
            .prop_map(String::from_iter)
            .boxed()
    };
    // 10,000 cases miss this one, so it gets five times as many.
    run_for(
        cases * 5,
        "normalize twice = once, Gurmukhi only",
        text(unicode_alphabet()),
        CHECKS[0].1,
    );
    let both = [unicode_alphabet(), ascii_alphabet()].concat();
    for (name, check) in CHECKS {
        run(name, text(both.clone()), *check);
    }

    // normalize_unicode: "sorts marks into left → top → bottom → right order". So the order
    // they arrive in must not matter. Joiners are left out, because the code says the order
    // around them is meaningful, and so is a second subjoined letter, which it says it
    // doesn't take in one go.
    let marks = "\u{0a3c}\u{0a51}\u{0a75}\u{0a3f}\u{0a47}\u{0a48}\u{0a4b}\u{0a4c}\u{0a41}\u{0a42}\u{0a3e}\u{0a40}\u{0a01}\u{0a71}\u{0a02}\u{0a70}\u{0a03}";
    let mark = prop::sample::select(marks.chars().map(String::from).collect::<Vec<_>>());
    let marked = (prop::collection::vec(mark, 0..6), any::<bool>()).prop_map(|(mut marks, sub)| {
        if sub {
            marks.push("\u{0a4d}\u{0a30}".into());
        }
        marks
    });
    run(
        "mark order does not matter",
        marked
            .prop_shuffle()
            .prop_map(|m| format!("\u{0a15}{}", m.concat()))
            .boxed(),
        |s| {
            let mut units: Vec<String> = Vec::new();
            for c in s.chars().skip(1) {
                match units.last_mut() {
                    Some(last) if last == "\u{0a4d}" => last.push(c),
                    _ => units.push(c.into()),
                }
            }
            units.sort();
            normalize_unicode(s.into()) == normalize_unicode(format!("\u{0a15}{}", units.concat()))
        },
    );

    // normalize_unicode: "sorts variation selectors preceding Gurmukhi characters into
    // canonical sequence".
    let selector = prop::sample::select(('\u{fe00}'..='\u{fe0d}').collect::<Vec<_>>());
    run(
        "variation selector order does not matter",
        prop::collection::vec(selector, 0..6)
            .prop_map(|v| String::from_iter(v) + "\u{0a2f}")
            .boxed(),
        |s| {
            let mut sorted: Vec<char> = s.chars().filter(|c| *c != '\u{0a2f}').collect();
            sorted.sort();
            normalize_unicode(s.into()) == normalize_unicode(String::from_iter(sorted) + "\u{0a2f}")
        },
    );

    // SantLipi: "Preserves yayya variants using variation selectors". So the three variants
    // come back from ASCII → Unicode → ASCII, in order.
    run(
        "yayya variants survive Sant Lipi",
        prop::collection::vec(prop::sample::select(ascii_alphabet()), 0..16)
            .prop_map(String::from_iter)
            .boxed(),
        |s| {
            let yayya = |s: &str| s.chars().filter(|c| "Îïî".contains(*c)).collect::<String>();
            yayya(s) == yayya(&to_ascii(sant_lipi(s.into())))
        },
    );
}

fn corpus() {
    fn walk(dir: &Path, lines: &mut BTreeSet<String>) {
        for entry in fs::read_dir(dir).unwrap() {
            let path = entry.unwrap().path();
            if path.is_dir() {
                walk(&path, lines);
                continue;
            }
            let mut primary = false;
            for line in fs::read_to_string(path).unwrap().lines() {
                if line.starts_with("type = ") {
                    primary = line == "type = \"primary\"";
                } else if let Some(data) = line.strip_prefix("data = ").filter(|_| primary) {
                    lines.insert(data.trim_matches('"').into());
                }
            }
        }
    }
    let mut lines = BTreeSet::new();
    let root = concat!(
        env!("CARGO_MANIFEST_DIR"),
        "/../../../database/collections/lines"
    );
    walk(Path::new(root), &mut lines);
    let lines: Vec<String> = lines.into_iter().collect();

    let count = |name: &str, check: fn(&str) -> bool| {
        let (failed, _) = sweep(&lines, |s| check(s));
        println!("{name}: {failed} of {} distinct lines", lines.len());
    };
    count("normalize twice differs from once", |s| {
        stable(normalize_unicode, s)
    });
    count("to_unicode(SantLipi) twice differs from once", |s| {
        stable(sant_lipi, s)
    });
    count("to_unicode(Consortium) twice differs from once", |s| {
        stable(consortium, s)
    });
    count("two variation selectors in a row", |s| {
        let vs = |c: &char| ('\u{fe00}'..='\u{fe0d}').contains(c);
        !s.chars()
            .zip(s.chars().skip(1))
            .any(|(a, b)| vs(&a) && vs(&b))
    });
    count("loses a bindi before bihari when normalized", |s| {
        let ligatures = |s: &str| s.matches("\u{0a02}\u{200d}\u{0a40}").count();
        ligatures(s) == ligatures(&normalize_unicode(s.into()))
    });
    // Nothing claims this round trip is lossless, so this is a fact, not a bug.
    count(
        "changed by Unicode → ASCII → Unicode (Sant Lipi)",
        |s| {
            let before = sant_lipi(s.into());
            sant_lipi(to_ascii(before.clone())) == before
        },
    );
}

/// Each input is as small as it gets. `once` and `twice` should be equal in every row.
fn findings() {
    type Row = (&'static str, fn(String) -> String, &'static str);
    let rows: &[Row] = &[
        (
            "1 selectors never sorted",
            normalize_unicode,
            "\u{fe01}\u{fe00}\u{0a2f}",
        ),
        (
            "2 normalize not stable",
            normalize_unicode,
            "\u{0a71}\u{0a71}\u{0a02}",
        ),
        ("3 SantLipi not stable", sant_lipi, "\u{0a4d}X"),
        (
            "4 Consortium not stable",
            consortium,
            "\u{0a70}\u{0a02}\u{200d}\u{0a40}",
        ),
        (
            "5 a repeat is dropped",
            normalize_unicode,
            "\u{0a02}\u{200d}\u{0a40}\u{0a02}\u{200d}\u{0a40}",
        ),
        ("6 sihari passes a space", sant_lipi, "i "),
        ("6 sihari passes a digit", sant_lipi, "i1"),
    ];
    for (name, f, input) in rows {
        let once = f((*input).into());
        let twice = f(once.clone());
        println!(
            "{name}: {} once {} twice {}",
            show(input),
            show(&once),
            show(&twice)
        );
    }
    let s = "\u{0a13}\u{0a3f}\u{0a15}";
    let ascii = to_ascii(s.into());
    println!(
        "observation: {} to ASCII {ascii:?} and back {}",
        show(s),
        show(&sant_lipi(ascii.clone()))
    );
}

fn main() {
    match std::env::args().nth(1).as_deref() {
        Some("findings") => findings(),
        Some("chars") => chars(),
        Some("exhaustive") => exhaustive(),
        Some("random") => random(),
        Some("model") => model(),
        Some("corpus") => corpus(),
        _ => println!("usage: properties findings | chars | exhaustive | random | model | corpus"),
    }
}
