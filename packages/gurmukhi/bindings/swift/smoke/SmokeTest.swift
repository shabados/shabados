import Gurmukhi

/// Runs the README's examples.
@main
struct SmokeTest {
    static func main() {
        same(toAscii(input: "ਗੁਰੂ"), "gurU")
        same(toUnicode(input: "gurU", standard: .santLipi), "ਗੁਰੂ")

        same(transcribe(input: "ਸੁਤੁ", script: .latin), "sut")
        same(transcribe(input: "ਸੁਤੁ", script: .latinScholar), "sutu")
        same(transcribe(input: "ਕ", script: .devanagari), "क")

        same(remove(input: "ਸਬਦ. ਸਬਦ, ਸਬਦ; ਸਬਦ ॥", features: vishraams()), "ਸਬਦ ਸਬਦ ਸਬਦ ਸਬਦ ॥")
        same(
            detect(input: "ਸਬਦ ॥੧॥", features: [.numberedEnding]),
            [FeatureMatch(feature: .numberedEnding, start: 4, end: 7)]
        )

        print("PASS: Swift")
    }

    static func same<T: Equatable>(_ actual: T, _ expected: T) {
        precondition(actual == expected, "FAIL: expected \(expected), got \(actual)")
    }
}
