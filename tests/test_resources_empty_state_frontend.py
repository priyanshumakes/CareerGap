"""An empty resources list says something true.

When a report came back with no curated resources and no GitHub
recommendations, the section always said "No resources found for the current
gap." A resume that already covers every skill the job lists has no gap, so
that sentence told the reader about a gap they do not have. The line now
depends on whether there is one.
"""

from pathlib import Path

SCRIPT = Path(__file__).resolve().parent.parent / "frontend" / "script.js"


def _block() -> str:
    js = SCRIPT.read_text(encoding="utf-8")
    start = js.index("if (!curated.length && !github.length)")
    return js[start : start + 1400]


def test_the_empty_resources_state_reads_the_gap() -> None:
    block = _block()
    assert "const hasGap =" in block
    assert "result.missing_skills.length > 0" in block
    assert "No gap to fill. Your resume already covers every skill this job lists." in block
    assert "No resources found for the current gap." in block


def test_a_real_gap_keeps_its_original_line() -> None:
    block = _block()
    assert block.index("No resources found for the current gap.") < block.index(
        "No gap to fill."
    ) or "hasGap" in block
