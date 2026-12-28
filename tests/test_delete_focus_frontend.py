"""Deleting a saved analysis leaves focus somewhere real.

The delete button lives in the row it deletes, so after the list
re-rendered focus fell back to the page body and a keyboard user was
dropped at the top of the document. It now goes to the next row's
button, or to the Previous Analyses tab when the list is empty.
"""

from pathlib import Path

SCRIPT_JS = Path(__file__).resolve().parent.parent / "frontend" / "script.js"


def _delete_success_block(js: str) -> str:
    start = js.index('"Analysis deleted"')
    return js[max(0, start - 1400) : start]


def test_focus_moves_after_a_delete() -> None:
    block = _delete_success_block(SCRIPT_JS.read_text(encoding="utf-8"))
    assert "nextHistoryRow.focus({" in block
    assert "historyTab.focus({" in block
    assert "preventScroll: true" in block
    assert ".history-view-button" in block
