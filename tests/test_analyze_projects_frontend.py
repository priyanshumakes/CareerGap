"""Regression tests for the project rows on the analyze form.

The API requires at least one project (``projects: list[ProjectInput]``
with ``min_length=1``), and the page opens with one empty row that has
no remove control. Two problems used to share one message:

* nothing typed at all - the old text asked the reader to "complete
  every project", which asks them to finish a project they never
  started and never says a project is required;
* a row left half filled - the old text was right for this case.

An untouched row is also no longer sent to the API, so a user who adds
a second row and leaves it blank can still analyze.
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

__COLLECT_PROJECTS__

(function () {
    const failures = [];
    function expect(name, condition) {
        if (!condition) failures.push(name);
    }

    function row(name, description) {
        return {
            querySelector: function (selector) {
                return selector === ".project-name"
                    ? { value: name }
                    : { value: description };
            },
        };
    }

    // The page opens with one untouched row; it is not a project.
    global.document = {
        querySelectorAll: function () {
            return [row("", "")];
        },
    };
    expect(
        "an untouched row is dropped",
        collectProjects().length === 0
    );

    // A half-filled row is kept, so validation can point at it.
    global.document = {
        querySelectorAll: function () {
            return [row("Timetable app", "")];
        },
    };
    const partial = collectProjects();
    expect("a half-filled row is kept", partial.length === 1);
    expect("its name survives", partial[0].name === "Timetable app");

    // A finished project plus an added blank row sends one project.
    global.document = {
        querySelectorAll: function () {
            return [row("Timetable app", "Flask app."), row("", "")];
        },
    };
    const mixed = collectProjects();
    expect("the blank row is dropped", mixed.length === 1);
    expect(
        "the finished project is sent",
        mixed[0].name === "Timetable app" &&
            mixed[0].description === "Flask app."
    );

    if (failures.length) {
        console.log("FAILED: " + failures.join(", "));
        process.exit(1);
    }
    console.log("project rows OK");
})();
"""


@pytest.mark.skipif(
    shutil.which("node") is None,
    reason="node is required to run the frontend handler test",
)
def test_untouched_project_rows_are_not_sent():
    source = SCRIPT_JS.read_text(encoding="utf-8")
    program = _NODE_PROGRAM.replace(
        "__COLLECT_PROJECTS__",
        _extract_braced_block(source, "function collectProjects("),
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
    assert "project rows OK" in result.stdout


def test_an_empty_form_asks_for_a_project_instead_of_completion():
    source = SCRIPT_JS.read_text(encoding="utf-8")
    compact = re.sub(r"\s+", "", source)

    assert "Addatleastoneprojectbeforeanalyzing" in compact
    assert "Pleasecompleteeveryprojectnameanddescription" in compact
    assert "noProjectAtAll" in compact


def test_the_two_project_problems_are_checked_separately():
    """The half-filled case must ignore untouched rows, so a finished
    project plus a blank added row is not an error."""

    source = SCRIPT_JS.read_text(encoding="utf-8")
    start = source.index("const invalidProject")
    block = source[start : start + 600]
    compact = re.sub(r"\s+", "", block)

    assert "(project.name||project.description)" in compact
