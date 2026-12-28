"""The paw panel closes when focus leaves it.

The panel is a role="dialog", but tabbing past its last row walked
focus into the page underneath while the panel stayed open on top of
it, so a keyboard user was reading a page they could not see. A tap
outside already closed it; a focus move outside now does the same.

A tap on the panel's own text must not close it: that leaves focus on
the page body with no related target.
"""

import re
from pathlib import Path

SCRIPT_JS = Path(__file__).resolve().parent.parent / "frontend" / "script.js"


def _menu_block(js: str) -> str:
    start = js.index('const navMenu = document.getElementById("nav-menu")')
    end = js.index("navMenuThemeButtons.forEach", start)
    return js[start:end]


def test_menu_listens_for_focus_leaving() -> None:
    block = _menu_block(SCRIPT_JS.read_text(encoding="utf-8"))
    assert 'navMenu.addEventListener("focusout"' in block


def test_a_focus_with_no_target_does_not_close_it() -> None:
    block = _menu_block(SCRIPT_JS.read_text(encoding="utf-8"))
    handler = block[block.index('navMenu.addEventListener("focusout"') :]
    handler = handler[: handler.index("closeNavMenu(false);")]
    assert "if (!next) {" in handler, "a tap on the panel text leaves no related target"
    assert "return;" in handler


def test_focus_moving_inside_the_panel_keeps_it_open() -> None:
    block = _menu_block(SCRIPT_JS.read_text(encoding="utf-8"))
    handler = block[block.index('navMenu.addEventListener("focusout"') :]
    assert "navMenu.contains(next)" in handler
    assert "navMenuTriggers.some" in handler
