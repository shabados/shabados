// The real file, not a copy. Its functions are private to the crate.
#[path = "../../../../packages/gurmukhi/src/helpers.rs"]
#[allow(dead_code, unused_imports, unused_macros)]
mod helpers;

pub mod model;

#[cfg(kani)]
mod model_proofs {
    use crate::model::normalize;

    /// Any characters at all, not only Gurmukhi.
    fn check<const N: usize>(allow_two_adhaks: bool) {
        let s: [char; N] = kani::any();
        if !allow_two_adhaks {
            let adhaks = s.iter().filter(|c| **c == '\u{0a71}').count();
            kani::assume(adhaks < 2);
        }
        let once = normalize(s);
        assert!(normalize(once) == once);
    }

    #[kani::proof]
    fn idempotent_3() {
        check::<3>(true);
    }

    #[kani::proof]
    fn idempotent_3_one_adhak() {
        check::<3>(false);
    }

    #[kani::proof]
    fn idempotent_4_one_adhak() {
        check::<4>(false);
    }

    #[kani::proof]
    fn idempotent_6_one_adhak() {
        check::<6>(false);
    }
}

#[cfg(kani)]
mod proofs {
    use crate::helpers::*;
    use gurmukhi::unicode::normalize::{decompose_vowels, normalize_unicode};

    /// Kani's compiler crashes on this: the regex crate uses a thread-local.
    #[kani::proof]
    #[kani::unwind(3)]
    fn normalize_one_char() {
        let c: char = kani::any();
        normalize_unicode(c.to_string());
    }

    /// And on this: a HashMap takes its seed from a thread-local.
    #[kani::proof]
    #[kani::unwind(6)]
    fn two_maps_unstubbed() {
        build_order_map("ab");
    }

    #[kani::proof]
    #[kani::unwind(12)]
    fn decompose_one_char() {
        let c: char = kani::any();
        decompose_vowels(c.to_string());
    }

    /// A seed that doesn't crash it.
    fn fixed_state() -> std::hash::RandomState {
        // Safety: a RandomState is its two u64 keys.
        unsafe { std::mem::transmute([1u64, 2u64]) }
    }

    /// Should fail: build_order_map only ever keeps its first caller's order.
    #[kani::proof]
    #[kani::stub(std::hash::RandomState::new, fixed_state)]
    #[kani::unwind(6)]
    fn two_maps() {
        build_order_map("ab");
        let second = build_order_map("cd");
        assert_eq!(second.get(&'c'), Some(&0));
    }

    #[kani::proof]
    #[kani::stub(std::hash::RandomState::new, fixed_state)]
    #[kani::unwind(6)]
    fn sort_two() {
        let s: String = [kani::any::<char>(), kani::any()].iter().collect();
        let map = build_order_map("ab");
        let once = sort_by_order_map(&s, map);
        assert_eq!(sort_by_order_map(&once, map), once);
    }

    #[kani::proof]
    #[kani::unwind(12)]
    fn replace_one_char() {
        let c: char = kani::any();
        replace_str(&[("a", "b")])(c.to_string());
    }

    #[kani::proof]
    #[kani::unwind(6)]
    fn translate_one_char() {
        let c: char = kani::any();
        translate_str(|c| c.to_string())(c.to_string());
    }
}
