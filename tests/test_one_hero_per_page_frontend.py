"""Each workspace opens on its own hero, not the landing page's.

The landing hero and the three-steps band are global, so Saved Analyses,
Resume Builder and Interview Studio each opened on the same "Build a career
that actually grows." band and pushed their own hero two thousand pixels
down. The history page also repeated its own words: the switcher said
"Previous Analyses" and the hero's button said it again right underneath.
"""

from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent / "frontend"
STYLE_CSS = ROOT / "style.css"
INDEX_HTML = ROOT / "index.html"


def test_landing_bands_step_aside_on_the_other_workspaces() -> None:
    css = STYLE_CSS.read_text(encoding="utf-8")
    start = css.index("body:has(#analysis-history:not(.hidden)) .hero,")
    block = css[start : start + 700]
    for selector in (
        "body:has(#resume-builder:not(.hidden)) .hero",
        "body:has(#interview-studio:not(.hidden)) .hero",
        "body:has(#resume-builder:not(.hidden)) #how-it-works",
        "body:has(#interview-studio:not(.hidden)) #how-it-works",
    ):
        assert selector in block
    assert "display: none" in block


def test_history_hero_drops_its_duplicate_button() -> None:
    css = STYLE_CSS.read_text(encoding="utf-8")
    assert "#analysis-history .hero-button {" in css


def test_the_two_rewritten_descriptions_are_in_place() -> None:
    html = INDEX_HTML.read_text(encoding="utf-8")
    assert "Every analysis you have run, kept in one place." in html
    assert "One set of sections, as many versions as you need." in html
    # The two that stay keep their original wording.
    assert "Understand where you stand, discover" in html
    assert "Practice technical, behavioral, and" in html
