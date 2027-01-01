# Runs the README's examples through the gem's own entry point, as an app would.
$LOAD_PATH.unshift(File.expand_path("lib", __dir__))
require "gurmukhi"

def check(actual, expected)
  raise "FAIL: expected #{expected.inspect}, got #{actual.inspect}" unless actual == expected
end

check Gurmukhi.to_ascii("ਗੁਰੂ"), "gurU"
check Gurmukhi.to_unicode("gurU", Gurmukhi::UnicodeStandard::SANT_LIPI), "ਗੁਰੂ"

check Gurmukhi.transcribe("ਸੁਤੁ", Gurmukhi::Script::LATIN), "sut"
check Gurmukhi.transcribe("ਸੁਤੁ", Gurmukhi::Script::LATIN_SCHOLAR), "sutu"
check Gurmukhi.transcribe("ਕ", Gurmukhi::Script::DEVANAGARI), "क"

check Gurmukhi.remove("ਸਬਦ. ਸਬਦ, ਸਬਦ; ਸਬਦ ॥", Gurmukhi.vishraams), "ਸਬਦ ਸਬਦ ਸਬਦ ਸਬਦ ॥"

match = Gurmukhi.detect("ਸਬਦ ॥੧॥", [Gurmukhi::Feature::NUMBERED_ENDING]).first
check [match.feature, match.start, match.end], [Gurmukhi::Feature::NUMBERED_ENDING, 4, 7]

puts "PASS: Ruby"
