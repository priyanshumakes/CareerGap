"""Deleting an interview session leaves focus on the next one.

The Delete button lives in the card it deletes, so the list re-render
dropped focus to the page body. It now goes to the next session's
Delete button.
"""

from pathlib import Path

SCRIPT_JS = Path(__file__).resolve().parent.parent / "frontend" / "script.js"


def test_focus_moves_after_a_session_delete() -> None:
    js = SCRIPT_JS.read_text(encoding="utf-8")
    start = js.index("async function deleteSession(sessionId)")
    block = js[start : start + 1200]
    assert "await loadHistory();" in block
    assert '".interview-history-card"' in block
    assert '".interview-history-delete"' in block
    assert "focus({ preventScroll: true })" in block
