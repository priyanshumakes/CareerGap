"""Regression tests for two result cards that used to state things the
data did not support.

1. ``inferRole`` returned the literal words "Target Role" when it could
   not infer a role, so the card rendered "Target Role" as the value
   under a "Target Role" label.
2. ``createNextSteps`` claimed "Your current skill set already aligns
   well." whenever it had no steps, including when the analysis carried
   no skills at all.

The node test runs the real helpers, extracted verbatim from
frontend/script.js, against both an empty and a populated result.
"""

import re
import shutil
import subprocess
import tempfile
from pathlib import Path

import pytest

FRONTEND_DIR = Path(__file__).resolve().parent.parent / "frontend"
SCRIPT_JS = FRONTEND_DIR / "script.js"


def _extract_braced_block(source: str, start_marker: str) -> str:
    """Return the block from ``start_marker`` through its matching brace."""

    start = source.index(start_marker)
    open_idx = source.index("{", start)
    depth = 0
    i = open_idx
    n = len(source)

    while i < n:
        char = source[i]

        if char in "\"'`":
            quote = char
            i += 1
            while i < n:
                if source[i] == "\\":
                    i += 2
                    continue
                if (
                    quote == "`"
                    and source[i] == "$"
                    and i + 1 < n
                    and source[i + 1] == "{"
                ):
                    i += 2
                    nested = 1
                    while i < n and nested > 0:
                        if source[i] == "{":
                            nested += 1
                        elif source[i] == "}":
                            nested -= 1
                        i += 1
                    continue
                if source[i] == quote:
                    break
                i += 1
            i += 1
            continue

        if char == "/" and i + 1 < n and source[i + 1] == "/":
            while i < n and source[i] != "\n":
                i += 1
            continue

        if char == "/" and i + 1 < n and source[i + 1] == "*":
            while i + 1 < n and not (
                source[i] == "*" and source[i + 1] == "/"
            ):
                i += 1
            i += 2
            continue

        if char == "{":
            depth += 1
        elif char == "}":
            depth -= 1
            if depth == 0:
                return source[start:i + 1]

        i += 1

    raise ValueError(f"unbalanced braces for {start_marker!r}")


_NODE_PROGRAM = r"""
'use strict';

__ESCAPE_HTML__

__INFER_ROLE__

__CREATE_NEXT_STEPS__

(function () {
    const failures = [];
    function expect(name, condition) {
        if (!condition) failures.push(name);
    }

    // A role it cannot infer is not a role.
    expect(
        "no skills infer no role",
        inferRole([]) === ""
    );
    expect(
        "unrelated skills infer no role",
        inferRole(["public speaking"]) === ""
    );
    expect(
        "backend skills still infer",
        inferRole(["flask"]) === "Backend Developer"
    );
    expect(
        "frontend skills still infer",
        inferRole(["react"]) === "Frontend Developer"
    );

    // Next steps must not claim alignment without data.
    const empty = createNextSteps({});
    expect(
        "empty result does not claim alignment",
        !empty.includes("already aligns well")
    );
    expect(
        "empty result says analyze again",
        empty.includes("Analyze again")
    );

    const aligned = createNextSteps({
        job_skills: ["Python", "SQL"],
        missing_skills: [],
        skill_priorities: [],
    });
    expect(
        "a real alignment still says so",
        aligned.includes("already aligns well")
    );

    const gaps = createNextSteps({
        job_skills: ["Python"],
        missing_skills: ["Docker"],
        skill_priorities: [],
    });
    expect(
        "gaps become steps",
        gaps.includes("Practice Docker")
    );

    if (failures.length) {
        console.log("FAILED: " + failures.join(", "));
        process.exit(1);
    }
    console.log("result fallbacks OK");
})();
"""


@pytest.mark.skipif(
    shutil.which("node") is None,
    reason="node is required to run the frontend handler test",
)
def test_result_fallbacks_do_not_invent_data():
    source = SCRIPT_JS.read_text(encoding="utf-8")

    program = (
        _NODE_PROGRAM.replace(
            "__ESCAPE_HTML__",
            _extract_braced_block(source, "function escapeHTML(value)"),
        )
        .replace(
            "__INFER_ROLE__",
            _extract_braced_block(source, "function inferRole("),
        )
        .replace(
            "__CREATE_NEXT_STEPS__",
            _extract_braced_block(source, "function createNextSteps("),
        )
    )

    handle = tempfile.NamedTemporaryFile(
        mode="w", encoding="utf-8", suffix=".js", delete=False
    )
    try:
        handle.write(program)
        handle.close()
        result = subprocess.run(
            ["node", handle.name], capture_output=True, text=True, timeout=60
        )
    finally:
        Path(handle.name).unlink(missing_ok=True)

    assert result.returncode == 0, f"{result.stdout}\n{result.stderr}"
    assert "result fallbacks OK" in result.stdout


def test_infer_role_does_not_return_its_own_label():
    helper = _extract_braced_block(
        SCRIPT_JS.read_text(encoding="utf-8"), "function inferRole("
    )
    assert 'return "Target Role";' not in helper
    assert 'return "";' in helper


def test_role_card_shows_a_missing_role_as_not_detected():
    helper = _extract_braced_block(
        SCRIPT_JS.read_text(encoding="utf-8"), "function createRoleInsights("
    )
    compact = re.sub(r"\s+", "", helper)
    assert '||"Notdetected"' in compact
