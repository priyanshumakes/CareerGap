"""The report names the job it is about, and only when it can.

The report is about 9,300px long on a phone and never named the job it was
run against, so a reader coming back to it could not tell which application
the numbers belonged to. The header now carries the first line of the job
description as a quiet "ROLE" line.

A line that is not a role is dropped rather than printed: a sentence opener,
a labelled field, a bare place, or anything running past 64 characters and
ending mid-thought.
"""

from pathlib import Path

FRONTEND = Path(__file__).resolve().parent.parent / "frontend"
SCRIPT = FRONTEND / "script.js"
INDEX = FRONTEND / "index.html"


def test_the_report_header_has_the_role_line() -> None:
    html = INDEX.read_text(encoding="utf-8")
    assert 'id="results-context"' in html
    assert 'id="results-context-role"' in html
    start = html.index('id="results-context"')
    assert "hidden" in html[start : start + 120]


def test_the_line_is_filled_when_a_report_renders() -> None:
    js = SCRIPT.read_text(encoding="utf-8")
    display = js[js.index("function displayResults(") :]
    assert "setResultsContext(" in display[:1600]
    assert 'document.getElementById(\n                        "job-description"' in display[:1600]


def test_a_line_that_is_not_a_role_is_dropped() -> None:
    js = SCRIPT.read_text(encoding="utf-8")
    body = js[js.index("function roleLineFrom(") : js.index("function setResultsContext(")]

    # the guards, in order
    assert "short.length > 64" in body
    assert "!/^[A-Z0-9]/.test(short)" in body
    assert "ROLE_STOP_OPENERS.some(" in body
    assert "ROLE_STOP_ENDINGS.indexOf(" in body
    assert "!ROLE_WORDS.test(short)" in body

    # the openers and endings that make a line a fragment, not a role
    for opener in ('"we "', '"job title"', '"location"', '"looking "', '"requirements"'):
        assert opener in js
    for ending in ('"with"', '"that"', '"of"'):
        assert ending in js


def test_the_saved_analysis_header_is_untouched() -> None:
    js = SCRIPT.read_text(encoding="utf-8")
    saved = js[js.index("savedResultsContent.innerHTML"):]
    saved = saved[: saved.index("savedResultsContent.classList.remove(")]
    assert "results-context" not in saved
    assert "setResultsContext(" not in saved
