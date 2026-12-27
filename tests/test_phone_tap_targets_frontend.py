"""Phone tap targets.

The bar's controls keep their drawn size and reach a 44px hit area
through an ::after overlay, the same technique the theme switch uses for
its knob. The paw - the menu button, and the only way into the panel on a
phone - was the one control left out, so it sat at its drawn 40px while
every control beside it answered a 44px tap.
"""

import re
from pathlib import Path

FRONTEND_DIR = Path(__file__).resolve().parent.parent / "frontend"
CRAFT_CSS = FRONTEND_DIR / "craft.css"


def _phone_block() -> str:
    """The tap-target rules, from the list that positions the controls
    through the rule that draws their hit area."""

    css = CRAFT_CSS.read_text(encoding="utf-8")
    start = css.index(".footer-legal::after")
    return css[max(0, start - 1500) : start + 800]


def test_the_paw_is_in_the_hit_area_list():
    block = _phone_block()
    compact = re.sub(r"\s+", "", block)

    assert ".navbar.menu-toggle{" in compact, (
        "the paw must be positioned so its hit area can be drawn"
    )
    assert ".navbar.menu-toggle::after{" in compact, (
        "the paw needs the 44px hit area the other bar controls have"
    )


def test_the_hit_area_is_a_full_44px():
    block = _phone_block()
    compact = re.sub(r"\s+", "", block)

    # The rule that carries the paw sets the same 44px floor as the rest.
    start = compact.index(".navbar.menu-toggle::after{")
    rule = compact[start : compact.index("}", start)]
    assert "min-height:44px" in rule
