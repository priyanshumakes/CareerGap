"""The analysis switcher says which panel is showing.

Current Analysis, Previous Analyses and Saved Analysis are a row of
tabs. Only the .active class changed when one was picked, so a screen
reader heard three buttons and no indication of which panel was in
front of it. The primary nav already sets aria-current on its active
button; the switcher now does the same, and clears it on views where
none of the three applies.
"""

from pathlib import Path

SCRIPT_JS = Path(__file__).resolve().parent.parent / "frontend" / "script.js"


def test_set_analysis_view_marks_the_active_tab() -> None:
    js = SCRIPT_JS.read_text(encoding="utf-8")
    start = js.index("if (savedAnalysisTab) {\n        savedAnalysisTab.classList.toggle(")
    block = js[start : start + 1400]
    assert 'setAttribute("aria-current", "true")' in block
    assert 'removeAttribute("aria-current")' in block
    for tab in ("currentAnalysisTab", "historyTab", "savedAnalysisTab"):
        assert tab in block


def test_other_views_clear_the_marker() -> None:
    js = SCRIPT_JS.read_text(encoding="utf-8")
    start = js.index("// Clear analysis tab states for non-analyze views")
    block = js[start : start + 700]
    assert block.count('removeAttribute("aria-current")') == 3
