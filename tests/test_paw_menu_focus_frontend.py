"""The paw panel closes when focus leaves it.

The panel is a role="dialog", but tabbing past its last row walked
focus into the page underneath while the panel stayed open on top of
it, so a keyboard user was reading a page they could not see. A tap
outside already closed it; a focus move outside now does the same.

A tap on the panel's own text must not close it: that leaves focus on
the page body with no related target.
"""

from pathlib import Path

SCRIPT_JS = Path(__file__).resolve().parent.parent / "frontend" / "script.js"


def _handler(js: str) -> str:
    start = js.index('navMenu.addEventListener("focusout"')
    return js[start : start + 1200]


def test_menu_listens_for_focus_leaving() -> None:
    assert 'navMenu.addEventListener("focusout"' in SCRIPT_JS.read_text(encoding="utf-8")


def test_a_focus_with_no_target_does_not_close_it() -> None:
    handler = _handler(SCRIPT_JS.read_text(encoding="utf-8"))
    before_close = handler[: handler.index("closeNavMenu(false);")]
    assert "if (!next) {" in before_close, "a tap on the panel text leaves no related target"
    assert "return;" in before_close


def test_focus_moving_inside_the_panel_keeps_it_open() -> None:
    handler = _handler(SCRIPT_JS.read_text(encoding="utf-8"))
    before_close = handler[: handler.index("closeNavMenu(false);")]
    assert "navMenu.contains(next)" in before_close
    assert "navMenuTriggers.some" in before_close
