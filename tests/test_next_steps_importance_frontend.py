"""Next Steps says why a skill is first.

The backend labels each priority Required, Preferred or Mentioned, but the
step subtitle compared that label against "HIGH", which no priority ever
carries, so every step read the same sentence and the ranking the report
had already worked out was invisible.
"""

from pathlib import Path

SCRIPT_JS = Path(__file__).resolve().parent.parent / "frontend" / "script.js"


def test_importance_notes_use_the_backend_labels() -> None:
    js = SCRIPT_JS.read_text(encoding="utf-8")
    start = js.index("function nextStepImportanceNote(")
    block = js[start : start + 700]
    assert '"required"' in block
    assert '"preferred"' in block
    assert '"mentioned"' in block
    assert "Required for this role." in block
    assert "Preferred for this role." in block
    assert "Mentioned in the posting." in block


def test_next_steps_uses_the_note() -> None:
    js = SCRIPT_JS.read_text(encoding="utf-8")
    start = js.index("function createNextSteps(")
    block = js[start : start + 2400]
    assert "nextStepImportanceNote(" in block
