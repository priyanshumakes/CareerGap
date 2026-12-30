"""The report heading is announced without drawing a box on the page.

The analysis flow moves focus to #results-heading so a screen reader hears
that the report arrived. The heading is a landmark, not a control, and it
cannot be reached with Tab, so the browser's default focus ring only ever
painted a stray 2px rectangle around "Here's where you stand." on every
analysis. The resume editor's heading already suppresses the same ring.
"""

from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent / "frontend"
CRAFT_CSS = ROOT / "craft.css"


def test_results_heading_draws_no_focus_ring() -> None:
    css = CRAFT_CSS.read_text(encoding="utf-8")
    start = css.index("#results-heading:focus,")
    block = css[start : start + 120]
    assert "#results-heading:focus-visible" in block
    assert "outline: none" in block


def test_the_editor_heading_rule_is_untouched() -> None:
    css = CRAFT_CSS.read_text(encoding="utf-8")
    assert "#resume-editor-heading:focus-visible {\n    outline: none;" in css
