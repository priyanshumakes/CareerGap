"""The section heroes keep their art on a phone.

The four illustrations used to be dropped below 1100px, which on an
Android phone read as the art not existing at all: the copy was there
and the drawing was not. He asked for the art back, small, per page.

The phone rule must scale the art as one 400x500 unit (a fixed small
width with the height following the same ratio), so the 1.5px line
work, the 52x28 chips and their 10px labels stay proportional instead
of turning into a slab. It must not simply unhide the 420x520 desktop
box.
"""

import re
from pathlib import Path

FRONTEND_DIR = Path(__file__).resolve().parent.parent / "frontend"
CRAFT_CSS = FRONTEND_DIR / "craft.css"


def _rule_blocks(source: str, selector: str) -> list[str]:
    """Every declaration block whose selector list contains ``selector``."""
    blocks = []
    for match in re.finditer(re.escape(selector) + r"\s*\{([^}]*)\}", source):
        blocks.append(match.group(1))
    return blocks


def test_no_rule_hides_the_illustration_below_1100() -> None:
    css = CRAFT_CSS.read_text(encoding="utf-8")
    for selector in (".hero-illustration", ".cg-hero-band .hero-illustration"):
        for block in _rule_blocks(css, selector):
            assert "display: none" not in block.replace("\n", " "), selector


def test_phone_art_is_one_small_unit() -> None:
    css = CRAFT_CSS.read_text(encoding="utf-8")
    for selector in (".hero-illustration", ".cg-hero-band .hero-illustration"):
        phone = [
            b
            for b in _rule_blocks(css, selector)
            if "width: 168px" in b
        ]
        assert phone, f"{selector} has no small-width phone rule"
        block = phone[0]
        assert "height: auto" in block
        assert "aspect-ratio: 4 / 5" in block, "the art must keep the 400x500 ratio"
        assert "max-width: 55%" in block
        assert "margin: 26px auto 0" in block, "the art sits under the copy, centred"


def test_phone_art_rule_sits_inside_a_max_width_query() -> None:
    css = CRAFT_CSS.read_text(encoding="utf-8")
    index = css.index("width: 168px")
    before = css[:index]
    media = before.rfind("@media")
    assert media != -1
    assert "max-width: 1100px" in before[media : media + 60]


def test_desktop_box_is_untouched() -> None:
    css = CRAFT_CSS.read_text(encoding="utf-8")
    block = _rule_blocks(css, ".cg-hero-band .hero-illustration")[0]
    assert "width: 420px" in block
    assert "height: 520px" in block
