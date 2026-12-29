"""The Previous Analyses button lands its list clear of the sticky nav.

The hero button on the history page is a plain anchor to
#analysis-history-list, and that id carried no scroll-margin at all, so the
jump put the list at the very top of the viewport with the first saved row
behind the navbar.
"""

from pathlib import Path

STYLE_CSS = Path(__file__).resolve().parent.parent / "frontend" / "style.css"


def test_history_list_is_in_the_secondary_nav_target_group() -> None:
    css = STYLE_CSS.read_text(encoding="utf-8")
    start = css.index("#analyze,\n#results,\n#saved-analysis,")
    block = css[start : start + 400]
    assert "#analysis-history-list," in block
    assert "scroll-margin-top" in block
