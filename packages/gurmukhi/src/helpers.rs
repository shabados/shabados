use std::collections::HashMap;

#[macro_export]
macro_rules! pipe {
    ($input:expr, $func:expr) => {
        $func($input)
    };
    ($input:expr, $func:expr, $($rest:expr),+) => {
        $crate::helpers::pipe!($func($input), $($rest),+)
    };
}
pub use pipe;

macro_rules! translation_map {
  ($($from:literal => $to:literal),* $(,)?) => {
      |c| match c {
          $($from => $to.to_string(),)*
          _ => c.to_string(),
      }
  };
}

pub(crate) use translation_map;

pub(crate) fn translate_str<F>(map: F) -> impl Fn(String) -> String
where
    F: Fn(char) -> String + Copy,
{
    move |input| input.chars().map(map).collect()
}

pub(crate) fn replace_str(replacements: &[(&str, &str)]) -> impl Fn(String) -> String {
    move |input| {
        replacements
            .iter()
            .fold(input.to_string(), |acc, (search, replacement)| {
                acc.replace(search, replacement)
            })
    }
}

// The first pattern a call site sees is kept for good, so it must be a constant.
macro_rules! regex {
    ($re:expr $(,)?) => {{
        static RE: once_cell::sync::OnceCell<regex::Regex> = once_cell::sync::OnceCell::new();
        RE.get_or_init(|| regex::Regex::new($re).unwrap())
    }};
}

pub(crate) use regex;

macro_rules! replace_regex {
    ($pattern:literal, $replacement:literal) => {
        move |input: String| {
            let re = $crate::helpers::regex!($pattern);
            re.replace_all(&input, $replacement).to_string()
        }
    };
    ($pattern:literal, |$caps:ident: &regex::Captures| $body:expr) => {
        move |input: String| {
            let re = $crate::helpers::regex!($pattern);
            re.replace_all(&input, |$caps: &regex::Captures| $body)
                .to_string()
        }
    };
    ($pattern:expr, $replacement:literal) => {
        move |input: String| {
            let re = $crate::helpers::regex!($pattern);
            re.replace_all(&input, $replacement).to_string()
        }
    };
    ($pattern:expr, |$caps:ident: &regex::Captures| $body:expr) => {
        move |input: String| {
            let re = $crate::helpers::regex!($pattern);
            re.replace_all(&input, |$caps: &regex::Captures| $body)
                .to_string()
        }
    };
}

pub(crate) use replace_regex;

/// Repeats `pass` until it changes nothing, for passes whose later steps can leave work for
/// their earlier ones. What comes out is stable by construction: running it again is a no-op.
///
/// `pass` must always get there, or this never returns. Ours do, because each change moves
/// marks closer to their order or shortens the text. Where one step reverses another, as
/// converting to Sant Lipi and back does, the two cancel within a single pass.
pub(crate) fn until_stable(input: String, pass: impl Fn(String) -> String) -> String {
    let mut current = input;
    loop {
        let next = pass(current.clone());
        if next == current {
            return current;
        }
        current = next;
    }
}

pub(crate) fn build_order_map(string: &str) -> HashMap<char, usize> {
    string
        .chars()
        .enumerate()
        .map(|(idx, ch)| (ch, idx))
        .collect()
}

pub(crate) fn sort_by_order_map(string: &str, map: &HashMap<char, usize>) -> String {
    let mut chars: Vec<char> = string.chars().collect();

    chars.sort_by_key(|c| map.get(c).copied().unwrap_or(usize::MAX));

    chars.into_iter().collect()
}
