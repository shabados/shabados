import uniffi.gurmukhi.*

/** Runs the README's examples. */
fun main() {
    same(toAscii("ਗੁਰੂ"), "gurU")
    same(toUnicode("gurU", UnicodeStandard.SANT_LIPI), "ਗੁਰੂ")

    same(transcribe("ਸੁਤੁ", Script.LATIN), "sut")
    same(transcribe("ਸੁਤੁ", Script.LATIN_SCHOLAR), "sutu")
    same(transcribe("ਕ", Script.DEVANAGARI), "क")

    same(remove("ਸਬਦ. ਸਬਦ, ਸਬਦ; ਸਬਦ ॥", vishraams()), "ਸਬਦ ਸਬਦ ਸਬਦ ਸਬਦ ॥")
    same(
        detect("ਸਬਦ ॥੧॥", listOf(Feature.NUMBERED_ENDING)),
        listOf(FeatureMatch(feature = Feature.NUMBERED_ENDING, start = 4u, end = 7u)),
    )

    println("PASS: Kotlin")
}

private fun same(actual: Any?, expected: Any?) =
    check(actual == expected) { "FAIL: expected $expected, got $actual" }
