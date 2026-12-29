"""Deleting a resume leaves focus in the list, not at the top.

The Delete button sits in the preview panel that closes when the resume
goes, so focus fell back to the page body. It now goes to the next
resume in the list, or to the button that starts a new one when the list
is empty.
"""

from pathlib import Path

SCRIPT_JS = Path(__file__).resolve().parent.parent / "frontend" / "script.js"


def test_focus_moves_after_a_resume_delete() -> None:
    js = SCRIPT_JS.read_text(encoding="utf-8")
    start = js.index("async function deleteResume()")
    block = js[start : start + 1800]
    assert 'document.querySelector(".resume-list-item")' in block
    assert "nextResumeRow.focus({ preventScroll: true })" in block
    assert "resumeElements.createBtn.focus({" in block
