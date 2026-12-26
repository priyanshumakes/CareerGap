"""Regression tests for the paw menu.

The paw is the last cell of the desktop nav pill and a circle in the
phone logo row. It opens one panel that repeats the four sections, the
theme and the account.

Two rules hold the round together:

1. The paw never replaces a route. Every section is still one tap away
   in the bar on both widths, so the panel is a convenience, not the
   only door.
2. Nothing is reimplemented. Each row forwards to the control that
   already owns the behaviour - the nav buttons, the account menu items
   and the theme toggle's own sweep - so a future change to any of them
   reaches the menu for free.
"""

import re
from pathlib import Path

FRONTEND_DIR = Path(__file__).resolve().parent.parent / "frontend"
INDEX_HTML = FRONTEND_DIR / "index.html"
SCRIPT_JS = FRONTEND_DIR / "script.js"
CRAFT_CSS = FRONTEND_DIR / "craft.css"


def _read(path: Path) -> str:
    return path.read_text(encoding="utf-8")


def test_paw_sits_inside_the_desktop_pill():
    html = _read(INDEX_HTML)

    nav = html.index('class="primary-nav"')
    nav_end = html.index("</nav>", nav)
    inside = html[nav:nav_end]

    assert 'id="menu-toggle"' in inside, "the desktop paw belongs in the pill"
    assert inside.index('id="menu-toggle"') > inside.index(
        'id="nav-interview-studio"'
    ), "the paw is the last cell of the pill, after the tabs"


def test_phone_paw_sits_in_the_logo_row():
    html = _read(INDEX_HTML)

    account_end = html.index('id="profile-menu"')
    phone_paw = html.index('id="menu-toggle-phone"')
    scroll = html.index('class="primary-nav-scroll"')

    assert account_end < phone_paw < scroll, (
        "the phone paw sits in the logo row, before the capsule"
    )


def test_panel_repeats_every_section_and_keeps_the_tabs():
    html = _read(INDEX_HTML)

    panel = html[html.index('id="nav-menu"') : html.index("<main>")]
    views = re.findall(r'data-view="([a-z-]+)"', panel)

    assert views == [
        "analyze",
        "resume-builder",
        "saved-analyses",
        "interview-studio",
    ], "the panel lists the four sections in bar order"

    # The bar keeps its own four tabs: the paw adds a door, not a wall.
    assert html.count('class="primary-nav-btn') == 4
    assert "primary-nav-scroll" in html


def test_panel_forwards_to_the_existing_controls():
    js = _read(SCRIPT_JS)

    assert '.primary-nav-btn[data-view="' in js, (
        "a section row clicks the real tab instead of switching views itself"
    )
    assert 'getElementById(\n                        button.getAttribute("data-account")' in js or (
        'button.getAttribute("data-account")' in js
    ), "an account row clicks the real account menu item"
    assert "sweepThemeFromToggle(button, theme)" in js, (
        "the menu reuses the theme toggle's own sweep"
    )


def test_menu_closes_on_escape_outside_tap_and_scroll():
    js = _read(SCRIPT_JS)

    assert 'event.key === "Escape"' in js
    assert '"pointerdown"' in js, "an outside tap closes the panel"
    assert 'addEventListener(\n                "scroll"' in js or '"scroll"' in js
    assert "closeNavMenu(false)" in js


def test_phone_paw_replaces_the_two_icons_but_not_the_way_back_in():
    css = _read(CRAFT_CSS)

    assert ".navbar .theme-toggle {\n        display: none;" in css, (
        "the theme icon moves into the menu on a phone"
    )
    assert "body:not(.cg-signed-out) .navbar .account-area" in css, (
        "the account icon only moves into the menu when there is a session, "
        "because signed out it is the way back in"
    )

    js = _read(SCRIPT_JS)
    assert 'classList.add("cg-signed-out")' in js
    assert 'classList.remove("cg-signed-out")' in js


def test_panel_rows_keep_the_phone_tap_floor():
    css = _read(CRAFT_CSS)

    assert ".nav-menu-theme button {\n        padding: 11px;" in css, (
        "the appearance buttons stay at the 44px floor on a phone"
    )
    assert ".nav-menu-close::after" in css, (
        "the close button gets an invisible 44px hit area"
    )


def test_panel_is_glass_and_sits_above_the_bar():
    css = _read(CRAFT_CSS)

    panel = css[css.index(".nav-menu {") :]
    assert "background-image: var(--cg-grain-capsule);" in panel
    assert "z-index: 200;" in panel, "the panel floats above the sticky bar"
    assert ".nav-menu[hidden] {\n    display: none;" in panel
