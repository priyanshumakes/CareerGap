"""The way into a resource is a thumb, not a pinpoint.

Each resource card's only action is a "View on GitHub", "Open Resource" or
"View Documentation" link. It is drawn 30 to 34px tall, and on a phone it
had no expanded hit area, so a tap a few pixels above or below the drawn
box landed on the card and did nothing. craft.css already gives every
other small control a 44px invisible hit area at phone widths; the
resource link was simply missing from that list. The drawn box is
unchanged, so nothing moves on screen.
"""

from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent / "frontend"
CRAFT_CSS = ROOT / "craft.css"


ANCHOR = "Controls smaller than 44px get an invisible hit area"


def _phone_block() -> str:
    css = CRAFT_CSS.read_text(encoding="utf-8")
    start = css.index(ANCHOR)
    return css[start : start + 2600]


def test_resource_link_gets_a_44px_hit_area_on_phones() -> None:
    block = _phone_block()
    assert "@media (max-width: 700px)" in block
    assert ".resource-link,\n    .history-delete-button," in block
    assert ".resource-link::after," in block
    assert "min-height: 44px" in block


def test_the_drawn_size_of_a_resource_link_is_untouched() -> None:
    style = (ROOT / "style.css").read_text(encoding="utf-8")
    assert ".resource-link {\n\n    display: inline-flex;" in style
    assert "padding: 8px;" in style


def test_desktop_keeps_its_own_hit_area() -> None:
    css = CRAFT_CSS.read_text(encoding="utf-8")
    outside = css[: css.index(ANCHOR)]
    assert ".resource-link::after" not in outside
