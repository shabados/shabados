pub(super) mod devanagari;
pub(super) mod latin;
pub(super) mod latin_scholar;

/// Applies `rule` to each word. A vishraam ends a word, as a space does: it marks where to
/// pause, so it must not change how the word before it is written.
fn map_words(input: &str, rule: impl Fn(&str) -> String) -> String {
    let ends_word = |c: char| c.is_whitespace() || ";,.".contains(c);

    input
        .split_inclusive(ends_word)
        .map(|piece| {
            let word = piece.trim_end_matches(ends_word);
            rule(word) + &piece[word.len()..]
        })
        .collect()
}
