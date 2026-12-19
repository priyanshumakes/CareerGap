"""Tests for the advice section's saved-analysis path.

Old rows were written before the advisor answered in fixed fields: they
carry the deterministic evidence plus one markdown blob, and no card
payload. The section has to rebuild the same cards from that row, with
no model call, and must never show markdown syntax (a pipe table, a
literal <br>, heading marks) to the reader.

The behavioural tests run the real helpers, extracted from
frontend/script.js, through Node. Python-side pins cover the source
structure.
"""

import re
import shutil
import subprocess
import tempfile
from pathlib import Path

import pytest

FRONTEND_DIR = Path(__file__).resolve().parent.parent / "frontend"
SCRIPT_JS = FRONTEND_DIR / "script.js"
CRAFT_CSS = FRONTEND_DIR / "craft.css"


# ============================================================
# SOURCE EXTRACTION
# ============================================================

def _extract_braced_block(source: str, start_marker: str) -> str:
    """Return the block that opens with the first ``{`` after
    ``start_marker`` and closes with its matching brace, skipping
    strings, template literals and comments."""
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
                if source[i] == quote:
                    break
                i += 1
            i += 1
            continue

        if char == "/" and i + 1 < n and source[i + 1] == "/":
            i = source.index("\n", i)
            continue

        if char == "/" and i + 1 < n and source[i + 1] == "*":
            i = source.index("*/", i) + 2
            continue

        if char == "{":
            depth += 1
        elif char == "}":
            depth -= 1
            if depth == 0:
                return source[start:i + 1]

        i += 1

    raise AssertionError(f"unbalanced braces after {start_marker!r}")


def _extract_const(source: str, name: str) -> str:
    """Return ``const NAME = {...};`` verbatim."""
    start = source.index(f"const {name} = {{")
    end = source.index("};", start) + 2
    return source[start:end]


def _read(path: Path) -> str:
    return path.read_text(encoding="utf-8")


_NODE_TEST_TEMPLATE = r"""
(function () {
    __CONSTS__

    __ADVICE_TEXT__
    __ADVICE_PERCENT__
    __ADVICE_NUMBER__
    __ADVICE_IMPORTANCE_PERCENT__
    __ADVICE_GAP_PRIORITY__
    __NORMALIZE_CARDS__
    __STORED_LINES__
    __STORED_MOVES__
    __STORED_ASSESSMENT__
    __STORED_PROJECT_NOTE__
    __DERIVE_CARDS__
    __PROSE_BLOCKS__

    const failures = [];

    const expect = (label, condition) => {
        if (!condition) failures.push(label);
    };

    // A row written before the advisor returned fixed fields.
    const legacy = {
        score: 16.67,
        matched_skills: ["Git"],
        job_skills: ["JavaScript", "TypeScript", "React", "HTML", "CSS", "Git"],
        skill_priorities: [
            { skill: "TypeScript", importance: "Preferred", market_demand: 41 },
            { skill: "JavaScript", importance: "Required", market_demand: null },
        ],
        project_analysis: [
            { name: "CareerGap", skills: ["Python", "JavaScript"] },
            { name: "SVAYAM", skills: ["React"] },
        ],
        ai_advice: [
            "## 1. Current assessment",
            "",
            "You are closer than the score suggests.<br>That is a gap in evidence.",
            "",
            "## 2. Most important skill gap",
            "",
            "JavaScript is required here.",
            "",
            "| Skill | Importance |",
            "| --- | --- |",
            "| JavaScript | Required |",
            "",
            "## 3. Practical action plan",
            "",
            "- Ship one page",
            "- Write it up",
            "- Record a walkthrough",
            "",
            "## 4. Project advice",
            "",
            "CareerGap is the strongest evidence you have.",
        ].join("\n"),
    };

    const cards = deriveAdviceCards(legacy);

    expect("cards built", !!cards);
    expect("score kept", cards.score === 16.67);
    expect(
        "count line",
        cards.verdict.summary === "You match 1 of 6 skills this role lists."
    );
    expect("gap is the required skill", cards.gap.skill === "JavaScript");
    expect("importance band", cards.gap.importancePercent === 100);
    expect("unknown demand stays null", cards.gap.demandPercent === null);
    expect("no invented gap prose", cards.gap.why === "");
    expect("three moves", cards.moves.length === 3);
    expect("first move", cards.moves[0] === "Ship one page");
    expect(
        "assessment mapped",
        cards.standing.body ===
            "You are closer than the score suggests. That is a gap in evidence."
    );
    expect("project chosen", cards.project.name === "CareerGap");
    expect(
        "project note mapped",
        cards.project.note === "CareerGap is the strongest evidence you have."
    );

    // A row with no evidence at all cannot become cards: the prose
    // fallback takes over instead of an empty card.
    expect(
        "no evidence means no cards",
        deriveAdviceCards({ ai_advice: "Some advice." }) === null
    );

    // Recorded demand renders as its number.
    const withDemand = deriveAdviceCards({
        score: 40,
        skill_priorities: [
            { skill: "Docker", importance: "Required", market_demand: 62 },
        ],
    });
    expect("demand kept", withDemand.gap.demandPercent === 62);

    // Prose fallback strips every markdown artifact.
    const blocks = adviceProseBlocks(legacy.ai_advice);
    const joined = blocks.join(" ");
    expect("no <br>", !/<br/i.test(joined));
    expect("no pipes", joined.indexOf("|") === -1);
    expect("no heading marks", joined.indexOf("#") === -1);
    expect("no bold marks", joined.indexOf("**") === -1);
    expect("no separator row", joined.indexOf("---") === -1);
    expect("keeps the words", joined.indexOf("Ship one page") !== -1);

    if (failures.length > 0) {
        console.log("FAILED: " + failures.join(", "));
        process.exit(1);
    }

    console.log("advice saved-card handlers OK");
})();
"""


def _run_node_advice_test() -> subprocess.CompletedProcess:
    source = _read(SCRIPT_JS)

    program = (
        _NODE_TEST_TEMPLATE
        .replace(
            "__CONSTS__",
            _extract_const(source, "ADVICE_IMPORTANCE_PERCENT")
            + "\n    "
            + _extract_const(source, "ADVICE_IMPORTANCE_RANK"),
        )
        .replace(
            "__ADVICE_TEXT__",
            _extract_braced_block(source, "function adviceText("),
        )
        .replace(
            "__ADVICE_PERCENT__",
            _extract_braced_block(source, "function advicePercent("),
        )
        .replace(
            "__ADVICE_NUMBER__",
            _extract_braced_block(source, "function adviceNumber("),
        )
        .replace(
            "__ADVICE_IMPORTANCE_PERCENT__",
            _extract_braced_block(
                source, "function adviceImportancePercent("
            ),
        )
        .replace(
            "__ADVICE_GAP_PRIORITY__",
            _extract_braced_block(source, "function adviceGapPriority("),
        )
        .replace(
            "__NORMALIZE_CARDS__",
            _extract_braced_block(source, "function normalizeAdviceCards("),
        )
        .replace(
            "__STORED_LINES__",
            _extract_braced_block(source, "function adviceStoredLines("),
        )
        .replace(
            "__STORED_MOVES__",
            _extract_braced_block(source, "function adviceStoredMoves("),
        )
        .replace(
            "__STORED_ASSESSMENT__",
            _extract_braced_block(source, "function adviceStoredAssessment("),
        )
        .replace(
            "__STORED_PROJECT_NOTE__",
            _extract_braced_block(source, "function adviceStoredProjectNote("),
        )
        .replace(
            "__DERIVE_CARDS__",
            _extract_braced_block(source, "function deriveAdviceCards("),
        )
        .replace(
            "__PROSE_BLOCKS__",
            _extract_braced_block(source, "function adviceProseBlocks("),
        )
    )

    handle = tempfile.NamedTemporaryFile(
        mode="w",
        encoding="utf-8",
        suffix=".js",
        delete=False,
    )

    try:
        handle.write(program)
        handle.close()

        return subprocess.run(
            ["node", handle.name],
            capture_output=True,
            text=True,
            timeout=60,
        )
    finally:
        Path(handle.name).unlink(missing_ok=True)


# ============================================================
# BEHAVIOUR
# ============================================================

@pytest.mark.skipif(
    shutil.which("node") is None,
    reason="node is required to run the advice card tests",
)
def test_saved_row_becomes_cards_and_never_shows_markdown():
    result = _run_node_advice_test()

    assert result.returncode == 0, (
        "Advice saved-card test failed:\n"
        f"{result.stdout}\n{result.stderr}"
    )
    assert "FAILED" not in result.stdout
    assert "advice saved-card handlers OK" in result.stdout


# ============================================================
# SOURCE PINS
# ============================================================

def test_the_advice_section_has_no_markdown_renderer():
    """The advice section must never print stored markdown to the DOM."""
    source = _read(SCRIPT_JS)

    assert "renderAdviceMarkdown" not in source
    assert "advice-step" not in source


def test_saved_rows_derive_cards_from_the_stored_analysis():
    source = _read(SCRIPT_JS)
    section = _extract_braced_block(source, "function createAICareerAdvice(")

    assert "deriveAdviceCards(" in section
    assert "renderAdviceProse(" in section


def test_prose_fallback_has_its_own_style():
    css = _read(CRAFT_CSS)

    assert ".advice-prose-line" in css
