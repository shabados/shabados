"""Runs the README's examples through the package's own entry point, as an app would."""

import os
import sys

sys.path.insert(0, os.path.dirname(__file__))

from gurmukhi import (
    Feature,
    FeatureMatch,
    Script,
    UnicodeStandard,
    detect,
    remove,
    to_ascii,
    to_unicode,
    transcribe,
    vishraams,
)


def check(actual, expected):
    assert actual == expected, f"FAIL: expected {expected!r}, got {actual!r}"


check(to_ascii("ਗੁਰੂ"), "gurU")
check(to_unicode("gurU", UnicodeStandard.SANT_LIPI), "ਗੁਰੂ")

check(transcribe("ਸੁਤੁ", Script.LATIN), "sut")
check(transcribe("ਸੁਤੁ", Script.LATIN_SCHOLAR), "sutu")
check(transcribe("ਕ", Script.DEVANAGARI), "क")

check(remove("ਸਬਦ. ਸਬਦ, ਸਬਦ; ਸਬਦ ॥", vishraams()), "ਸਬਦ ਸਬਦ ਸਬਦ ਸਬਦ ॥")
check(
    detect("ਸਬਦ ॥੧॥", [Feature.NUMBERED_ENDING]),
    [FeatureMatch(feature=Feature.NUMBERED_ENDING, start=4, end=7)],
)

print("PASS: Python")
