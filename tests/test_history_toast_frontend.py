"""The history toast must follow the action, not the render.

The list is re-rendered from the server on every load. When a mutation
observer raised "Saved to your history" for any added node, opening the
page announced a save, a failed load announced one, and a real save -
which replaces the whole list in one batch - matched neither branch.

The confirmation now comes from the analyze path, and only when the
response carries no save error, and from the delete path after the
delete succeeded.
"""

import re
from pathlib import Path

FRONTEND_DIR = Path(__file__).resolve().parent.parent / "frontend"
SCRIPT_JS = FRONTEND_DIR / "script.js"
CRAFT_MOTION = FRONTEND_DIR / "craft-motion.js"


def _read(path):
    return path.read_text(encoding="utf-8")


def test_rendering_the_history_list_does_not_claim_a_save():
    motion = _read(CRAFT_MOTION)

    assert 'toast("Saved to your history")' not in motion
    assert 'toast("Analysis deleted")' not in motion
    assert "function watchHistory" not in motion


def test_the_save_confirmation_comes_from_the_analyze_result():
    source = _read(SCRIPT_JS)
    start = source.index('window.cgToast(\n                            "Saved to your history"')
    guard = source[max(0, start - 700) : start]
    compact = re.sub(r"\s+", "", guard)

    # The toast sits behind the save-error check, so a failed save
    # cannot produce a confirmation.
    assert "!result.analysis_save_error" in compact
    assert "analysis_save_error" in compact


def test_the_delete_confirmation_comes_after_the_delete():
    source = _read(SCRIPT_JS)
    delete_call = source.index('"Analysis deleted"')
    before = source[max(0, delete_call - 400) : delete_call]
    compact = re.sub(r"\s+", "", before)

    # It follows the delete request and the history refresh.
    assert "loadAnalysisHistory()" in compact
    assert "method:" in compact or "DELETE" in source[:delete_call]
