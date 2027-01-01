// The other helpers from packages/gurmukhi/src/helpers.rs, unchanged, to show what Verus
// says about them as they are. Expected to fail.
use std::collections::HashMap;
use std::sync::OnceLock as OnceCell;
use vstd::prelude::*;

verus! {

fn translate_str<F>(map: F) -> impl Fn(String) -> String
where
    F: Fn(char) -> String + Copy,
{
    move |input| input.chars().map(map).collect()
}

fn replace_str(replacements: &[(&str, &str)]) -> impl Fn(String) -> String {
    move |input| {
        replacements
            .iter()
            .fold(input.to_string(), |acc, (search, replacement)| {
                acc.replace(search, replacement)
            })
    }
}

fn build_order_map(string: &str) -> &'static HashMap<char, usize> {
    static ORDER_MAP: OnceCell<HashMap<char, usize>> = OnceCell::new();

    ORDER_MAP.get_or_init(|| {
        string
            .chars()
            .enumerate()
            .map(|(idx, ch)| (ch, idx))
            .collect()
    })
}

fn main() {}

}
