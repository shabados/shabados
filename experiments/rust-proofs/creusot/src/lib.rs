// What Creusot can say about `sort_by_order_map` in packages/gurmukhi/src/helpers.rs.
use creusot_std::prelude::*;
use std::collections::HashMap;

// The real function, unchanged. Creusot rejects it: creusot-std has no specification for
// `HashMap::get`, `str::chars` or `sort_by_key`. Run with `--features real` to see.
#[cfg(feature = "real")]
pub fn sort_by_order_map(string: &str, map: &'static HashMap<char, usize>) -> String {
    let mut chars: Vec<char> = string.chars().collect();

    chars.sort_by_key(|c| map.get(c).copied().unwrap_or(usize::MAX));

    chars.into_iter().collect()
}

// The nearest it can do: our own sort, by a place given beside each character. So this says
// nothing about the real function, which calls the standard library's.
#[logic(open)]
pub fn in_order(s: Seq<(char, usize)>, end: Int) -> bool {
    pearlite! { forall<i, j> 0 <= i && i < j && j < end ==> s[i].1 <= s[j].1 }
}

#[ensures(in_order((^v)@, (^v)@.len()))]
#[ensures((^v)@.permutation_of(v@))]
pub fn sort_by_place(v: &mut Vec<(char, usize)>) {
    let old = snapshot! { v };
    let mut i = 0;
    #[invariant(i@ <= v@.len())]
    #[invariant(in_order(v@, i@))]
    #[invariant(v@.permutation_of(old@))]
    while i < v.len() {
        if i == 0 || v[i - 1].1 <= v[i].1 {
            i += 1;
        } else {
            v.swap(i - 1, i);
            i -= 1;
        }
    }
}
