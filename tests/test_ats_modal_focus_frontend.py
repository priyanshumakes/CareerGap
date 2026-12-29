"""The ATS dialog behaves like the modal it says it is.

The panel carries role="dialog" and aria-modal="true", but only a tap
outside closed it: Tab walked out of it into the page behind, and Escape
did nothing, so the keyboard ended up in content the panel was covering.
Closing also dropped focus at the top of the page instead of handing it
back to the button that opened it.

The panel now takes focus when it opens (it needs tabindex to be able to),
keeps Tab inside itself, closes on Escape, and returns focus to its opener.
"""

import re
from pathlib import Path

FRONTEND = Path(__file__).resolve().parent.parent / "frontend"


def _js() -> str:
    return (FRONTEND / "script.js").read_text(encoding="utf-8")


def test_panel_can_take_focus() -> None:
    html = (FRONTEND / "index.html").read_text(encoding="utf-8")
    assert re.search(r'<div class="ats-modal-content" tabindex="-1">', html)


def test_escape_closes_and_tab_stays_inside() -> None:
    js = _js()
    start = js.index("atsModalKeyHandler = function (event) {")
    block = js[start : start + 2000]
    assert 'event.key === "Escape"' in block
    assert 'event.key !== "Tab"' in block
    assert "first.focus()" in block and "last.focus()" in block


def test_closing_returns_focus_to_the_opener() -> None:
    js = _js()
    start = js.index("function closeAtsCheckModal()")
    block = js[start : start + 700]
    assert "atsModalOpener.focus({ preventScroll: true })" in block
    assert "removeEventListener" in block
