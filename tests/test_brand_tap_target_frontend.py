"""The logo answers a 44px tap like the controls beside it.

Every control in the phone bar reaches a 44px hit area through an
::after overlay while keeping its drawn size. The logo was left out of
that list, so it was a 40px link next to 44px neighbours - the same
omission the paw had.
"""

import re
from pathlib import Path

CRAFT_CSS = Path(__file__).resolve().parent.parent / "frontend" / "craft.css"


def _phone_block(css: str) -> str:
    start = css.index("@media (max-width: 700px)")
    end = css.index("\n}\n", css.index(".navbar .menu-toggle::after", start))
    return css[start:end]


def test_brand_is_in_the_hit_area_list() -> None:
    block = _phone_block(CRAFT_CSS.read_text(encoding="utf-8"))
    positioned = re.search(r"\.brand,\s*\n\s*\.theme-toggle,", block)
    assert positioned is not None, "the logo needs position: relative to carry the overlay"
    assert ".brand::after," in block


def test_the_overlay_is_still_forty_four() -> None:
    block = _phone_block(CRAFT_CSS.read_text(encoding="utf-8"))
    assert "min-height: 44px" in block
