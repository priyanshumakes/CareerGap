"""Opening a saved analysis moves the reader's focus to it.

The report renders below the history list and the page scrolls to it on
its own. Focus stayed on the View button, so a keyboard or screen-reader
user was still up in the list with no sign the report had arrived. The
section now takes focus, and because it is a region rather than a control
it draws no ring.
"""

from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent / "frontend"
INDEX_HTML = ROOT / "index.html"
SCRIPT_JS = ROOT / "script.js"
CRAFT_CSS = ROOT / "craft.css"


def test_saved_analysis_section_can_take_focus() -> None:
    html = INDEX_HTML.read_text(encoding="utf-8")
    start = html.index('id="saved-analysis"')
    tag_start = html.rindex("<section", 0, start)
    tag = html[tag_start : html.index(">", start)]
    assert 'tabindex="-1"' in tag
    assert 'aria-label="Saved analysis"' in tag


def test_focus_moves_after_the_saved_analysis_opens() -> None:
    js = SCRIPT_JS.read_text(encoding="utf-8")
    start = js.index("savedAnalysisSection.scrollIntoView")
    block = js[start : start + 400]
    assert "savedAnalysisSection.focus({ preventScroll: true })" in block


def test_the_focused_section_draws_no_ring() -> None:
    css = CRAFT_CSS.read_text(encoding="utf-8")
    start = css.index(".saved-analysis:focus")
    block = css[start : start + 200]
    assert ".saved-analysis:focus-visible" in block
    assert "outline: none" in block
