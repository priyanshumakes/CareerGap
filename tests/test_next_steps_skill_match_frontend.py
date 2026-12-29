"""A missing skill is not dropped because another skill's name contains it.

The Next Steps list skipped a missing skill when any earlier step's title
contained its name, so a priority on "React Native" removed the missing
skill "React" from the list altogether. The test now compares the skill
each step carries, not the sentence it prints.
"""

from pathlib import Path

SCRIPT_JS = Path(__file__).resolve().parent.parent / "frontend" / "script.js"


def test_steps_carry_their_skill() -> None:
    js = SCRIPT_JS.read_text(encoding="utf-8")
    start = js.index("function createNextSteps(")
    block = js[start : start + 3000]
    assert block.count("skill:") >= 2


def test_duplicate_check_compares_skills() -> None:
    js = SCRIPT_JS.read_text(encoding="utf-8")
    start = js.index("const alreadyIncluded")
    block = js[start : start + 400]
    assert "step.skill" in block
    assert "step.title" not in block
