// What Verus can say about `sort_by_order_map` in packages/gurmukhi/src/helpers.rs.
use std::collections::HashMap;
use vstd::prelude::*;
use vstd::std_specs::cmp::OrdSpec;

verus! {

broadcast use vstd::std_specs::hash::group_hash_axioms;

/// vstd has no specification for collecting characters into a String, so this line of the
/// real function is trusted, not proved: a String collected from a Vec<char> holds those
/// characters.
#[verifier::external_body]
fn collect_string(chars: Vec<char>) -> (out: String)
    ensures
        out@ == chars@,
{
    chars.into_iter().collect()
}

/// Where a character sorts: its place in the map, or last if the map doesn't have it.
pub open spec fn rank(map: Map<char, usize>, c: char) -> usize {
    if map.dom().contains(c) { map[c] } else { usize::MAX }
}

pub open spec fn in_order(map: Map<char, usize>, s: Seq<char>) -> bool {
    forall|i: int, j: int| 0 <= i < j < s.len() ==> rank(map, #[trigger] s[i]) <= rank(map, #[trigger] s[j])
}

pub(crate) fn sort_by_order_map(string: &str, map: &'static HashMap<char, usize>) -> (out: String)
    requires
        vstd::std_specs::hash::hash_map_inv(map),
    ensures
        out@.to_multiset() == string@.to_multiset(),
        in_order(map@, out@),
{
    assert(vstd::laws_eq::obeys_concrete_eq::<char>()) by {
        reveal(vstd::laws_eq::obeys_concrete_eq);
    }
    let mut chars: Vec<char> = string.chars().collect();
    assert(chars@ =~= string@);

    let key = |c: &char| -> (k: usize)
        ensures k == rank(map@, *c)
        { map.get(c).copied().unwrap_or(usize::MAX) };
    chars.sort_by_key(key);

    // Not in the real function, and it changes nothing: Verus only learns what the key of a
    // character is by seeing it called, so call it on each one.
    let mut i = 0;
    while i < chars.len()
        invariant
            i <= chars@.len(),
            forall|c: &char| #[trigger] call_requires(key, (c,)),
            forall|c: &char, k: usize| #[trigger] call_ensures(key, (c,), k) ==> k == rank(map@, *c),
            forall|j: int| #![trigger chars@[j]] 0 <= j < i ==> call_ensures(key, (&chars@[j],), rank(map@, chars@[j])),
        decreases chars@.len() - i,
    {
        key(&chars[i]);
        i += 1;
    }

    collect_string(chars)
}

/// Every character has its own place in the order. True of both lists normalize.rs sorts by.
pub open spec fn distinct_ranks(map: Map<char, usize>, s: Seq<char>) -> bool {
    forall|a: char, b: char| s.contains(a) && s.contains(b) && rank(map, a) == rank(map, b) ==> a == b
}

/// So for any length, the order the characters arrived in cannot matter, and sorting twice
/// is the same as sorting once.
pub proof fn one_sorted_form(map: Map<char, usize>, a: Seq<char>, b: Seq<char>)
    requires
        a.to_multiset() == b.to_multiset(),
        in_order(map, a),
        in_order(map, b),
        distinct_ranks(map, a),
    ensures
        a == b,
    decreases a.len(),
{
    broadcast use vstd::seq_lib::group_to_multiset_ensures;

    assert(a.to_multiset().len() == a.len() && b.to_multiset().len() == b.len());
    if a.len() > 0 {
        let (x, y) = (a.last(), b.last());
        assert(a.to_multiset().count(x) > 0 && b.to_multiset().count(y) > 0);
        assert(a.contains(y) && b.contains(x));
        let (i, j) = (a.index_of(y), b.index_of(x));
        assert(rank(map, a[i]) <= rank(map, x));
        assert(rank(map, b[j]) <= rank(map, y));
        assert(x == y);
        assert(a =~= a.drop_last().push(x) && b =~= b.drop_last().push(y));
        assert(a.drop_last().to_multiset() =~= a.to_multiset().remove(x));
        assert(b.drop_last().to_multiset() =~= b.to_multiset().remove(y));
        assert forall|c: char| #[trigger] a.drop_last().contains(c) implies a.contains(c) by {
            let k = a.drop_last().index_of(c);
            assert(a[k] == c);
        }
        one_sorted_form(map, a.drop_last(), b.drop_last());
    }
}

fn sorting_twice_is_sorting_once(string: &str, map: &'static HashMap<char, usize>)
    requires
        vstd::std_specs::hash::hash_map_inv(map),
        distinct_ranks(map@, string@),
{
    let once = sort_by_order_map(string, map);
    let twice = sort_by_order_map(once.as_str(), map);
    proof {
        broadcast use vstd::seq_lib::group_to_multiset_ensures;

        assert forall|c: char| once@.contains(c) implies string@.contains(c) by {
            assert(once@.to_multiset().count(c) > 0);
        }
        one_sorted_form(map@, once@, twice@);
    }
    assert(once@ == twice@);
}

fn main() {}
}
