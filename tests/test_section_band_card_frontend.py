"""The section bands are cards, with the pill eyebrow and their button.

The four section bands were shown to him as concept frames: the copy
inside a rounded card with a hairline border and the accent rail on
its left, the eyebrow in a pill, and a button. Only the Analyze hero
shipped with that treatment; the bands went live as loose text on the
page background with a plain uppercase eyebrow.

The band card reuses the Analyze hero card's own class, so the
material and both themes come from the same rules instead of a second
copy of them.
"""

import re
from pathlib import Path

FRONTEND_DIR = Path(__file__).resolve().parent.parent / "frontend"
INDEX_HTML = FRONTEND_DIR / "index.html"
STYLE_CSS = FRONTEND_DIR / "style.css"
SCRIPT_JS = FRONTEND_DIR / "script.js"


def test_every_band_copy_is_the_hero_card() -> None:
    html = INDEX_HTML.read_text(encoding="utf-8")
    assert html.count('class="cg-hero-copy hero-content"') == 3
    assert html.count('<div class="hero-rail" aria-hidden="true"><i></i></div>') == 3


def test_band_eyebrow_takes_the_pill() -> None:
    css = STYLE_CSS.read_text(encoding="utf-8")
    rule = re.search(
        r"\.hero \.eyebrow,\s*\n\.cg-hero-band \.eyebrow,\s*\n\.analysis-intro \.eyebrow \{",
        css,
    )
    assert rule is not None, "the pill rule must cover the bands and the Analyze card"
    block = css[rule.end() : css.index("}", rule.end())]
    assert "border-radius: 999px" in block
    assert "border: 1px solid var(--border)" in block


def test_resume_band_carries_its_button() -> None:
    html = INDEX_HTML.read_text(encoding="utf-8")
    assert re.search(r'id="hero-new-resume"[^>]*class="hero-button"', html, re.S) or re.search(
        r'class="hero-button"\s*\n\s*>\s*\n\s*New Resume', html
    )


def test_resume_band_button_forwards_to_the_panel_control() -> None:
    js = SCRIPT_JS.read_text(encoding="utf-8")
    assert 'wire("hero-new-resume", "create-resume-btn")' in js
