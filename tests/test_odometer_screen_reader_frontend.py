"""The score odometer reads as a number, not as its reel.

The odometer draws each digit as a column of 0-9 that rolls to the
final value, with the real digit kept in an off-screen span. Both were
plain text to assistive tech, so the score was announced as every digit
of every reel: "0123456789 6 0123456789 4 . 0123456789 0 %".

The reel is the picture. The off-screen target span carries the number
that is actually shown, so the reel is now hidden from the accessibility
tree and the target is what gets read.
"""

import re
from pathlib import Path

MOTION_JS = Path(__file__).resolve().parent.parent / "frontend" / "craft-motion.js"


def test_odometer_reel_is_hidden_from_assistive_tech() -> None:
    js = MOTION_JS.read_text(encoding="utf-8")
    assert 'class="cg-od-col" aria-hidden="true"' in js


def test_odometer_target_stays_readable() -> None:
    js = MOTION_JS.read_text(encoding="utf-8")
    match = re.search(r'<span class="cg-od-target">\' \+ ch \+ "</span>"', js)
    assert match is not None, "the target span must keep carrying the digit"
    assert 'aria-hidden' not in match.group(0)


def test_the_reel_still_builds_all_ten_digits() -> None:
    js = MOTION_JS.read_text(encoding="utf-8")
    assert 'for (var d = 0; d < 10; d++)' in js
    assert 'class="cg-od-d"' in js
