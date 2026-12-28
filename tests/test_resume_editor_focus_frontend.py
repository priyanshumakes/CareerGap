"""Opening and closing the resume editor leaves focus somewhere real.

The editor opens below the list. Before this, focus stayed on the page
body: a screen reader was never told the panel had appeared, and Cancel
dropped focus to the body when its own button disappeared with the
panel.

The heading takes focus rather than the first field, so the phone's
keyboard does not open on its own; the heading is a landmark, not a
control, so it draws no ring.
"""

import re
from pathlib import Path

FRONTEND = Path(__file__).resolve().parent.parent / "frontend"


def test_heading_is_a_focus_target() -> None:
    html = (FRONTEND / "index.html").read_text(encoding="utf-8")
    assert re.search(r'<h3 id="resume-editor-heading" tabindex="-1">Edit Resume</h3>', html)


def test_both_open_paths_focus_it() -> None:
    js = (FRONTEND / "script.js").read_text(encoding="utf-8")
    assert "function focusResumeEditorHeading()" in js
    create = js[js.index("function createResume()") :]
    assert "focusResumeEditorHeading();" in create[:1200]
    edit = js[js.index("async function editResume()") :]
    assert "focusResumeEditorHeading();" in edit[:1400]


def test_cancel_returns_focus_to_the_button_that_opened_it() -> None:
    js = (FRONTEND / "script.js").read_text(encoding="utf-8")
    block = js[js.index("function cancelEdit()") :]
    block = block[: block.index("async function deleteResume()")]
    assert "resumeElements.createBtn.focus({ preventScroll: true })" in block


def test_the_landmark_draws_no_ring() -> None:
    css = (FRONTEND / "craft.css").read_text(encoding="utf-8")
    assert "#resume-editor-heading:focus-visible" in css
    block = css[css.index("#resume-editor-heading:focus,") :]
    block = block[: block.index("}")]
    assert "outline: none" in block
