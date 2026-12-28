"""A finished analysis puts the reader on the report.

The page scrolls itself to the report, but nothing told assistive tech
the report had arrived: focus stayed where it was and no live region
carried the news. Focus now lands on the report's heading, which is the
standard way to announce new content on a long page.

The heading takes tabindex="-1" so it can receive focus without joining
the tab order, and the focus call uses preventScroll so the smooth
scroll the page already performs is not doubled.
"""

import re
from pathlib import Path

FRONTEND = Path(__file__).resolve().parent.parent / "frontend"


def test_results_heading_can_take_focus() -> None:
    html = (FRONTEND / "index.html").read_text(encoding="utf-8")
    assert re.search(r'<h2 id="results-heading" tabindex="-1">', html)


def test_focus_moves_to_the_heading_without_scrolling() -> None:
    js = (FRONTEND / "script.js").read_text(encoding="utf-8")
    start = js.index("resultsSection.scrollIntoView({")
    block = js[start : start + 700]
    assert 'document.getElementById("results-heading")' in block
    assert "focus({ preventScroll: true })" in block
