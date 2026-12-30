"""The interview progress line follows the answers.

It was written once, when the questions rendered, and never updated, so it
read "Question 1 of 5" over an empty bar however much of the interview was
done. Wiring it up exposed the second half: with every answer in, the count
was "answered + 1", which reads "Question 6 of 5".
"""

from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent / "frontend"
SCRIPT_JS = ROOT / "script.js"


def test_progress_follows_typing() -> None:
    js = SCRIPT_JS.read_text(encoding="utf-8")
    assert 'interviewForm.addEventListener("input", updateProgress);' in js


def test_progress_never_counts_past_the_last_question() -> None:
    js = SCRIPT_JS.read_text(encoding="utf-8")
    start = js.index("function updateProgress()")
    block = js[start : start + 900]
    assert "Math.min(answered + 1, questions.length)" in block
    assert "answered + 1} of" not in block
