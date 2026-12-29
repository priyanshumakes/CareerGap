"""The analysis rail stays off the previous-analyses list.

The rail is the report's six-section navigation (Overview, Skills,
Projects, Keywords, Resources, AI Advice). The history list is not a
report: none of those sections exist on it, so every tab was disabled and
the only thing the rail did was take 64px off the left of the column,
which pushed the hero and the Current/Previous switcher right on a phone
and made the page the only one of the four that did not line up.
"""

from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent / "frontend"
SCRIPT_JS = ROOT / "script.js"


def test_history_view_is_not_treated_as_a_report() -> None:
    js = SCRIPT_JS.read_text(encoding="utf-8")
    start = js.index("const anyReportOnScreen = [")
    block = js[start : start + 220]
    assert "resultsSection" in block
    assert "savedAnalysisSection" in block
    assert "analysisHistorySection" not in block
