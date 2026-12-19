"""Tests for the signal-card payload behind the AI advice section.

The rule these protect: every number on the card comes from the
deterministic CareerGap analysis, and the advisor only supplies prose.
A field the advisor leaves out is dropped, never invented.
"""

import advice_cards


PRIORITIES = [
    {
        "skill": "Docker",
        "importance": "Preferred",
        "market_demand": 72.0,
        "priority": "HIGH",
    },
    {
        "skill": "FastAPI",
        "importance": "Required",
        "market_demand": None,
        "priority": "HIGH",
    },
    {
        "skill": "Kubernetes",
        "importance": "Not stated",
        "market_demand": 40.0,
        "priority": "LOW",
    },
]

PROJECTS = [
    {"name": "CareerGap", "skills": ["Python", "FastAPI", "HTML"]},
    {"name": "Todo API", "skills": ["Python"]},
]

RESULTS = {
    "score": 62.0,
    "skill_priorities": PRIORITIES,
    "project_analysis": PROJECTS,
}

ADVICE = {
    "verdict_headline": "Ready to apply in about six weeks",
    "verdict_summary": "One gap is holding the score down.",
    "standing_title": "Your projects are stronger evidence than your resume",
    "standing_body": "Two projects already show the API work this role asks for.",
    "gap_skill": "Docker",
    "gap_why": "The postings ask for it and nothing in your projects shows it.",
    "moves": [
        "Write the design doc",
        "Add a load estimate",
        "Record a walkthrough",
        "A fourth move that must be dropped",
    ],
    "project_name": "Todo API",
    "project_note": "Add containerisation so the project proves it.",
}


# ============================================================
# EVIDENCE MAPPING
# ============================================================


def test_importance_percent_maps_the_three_bands():
    assert advice_cards.importance_percent("Required") == 100
    assert advice_cards.importance_percent("preferred") == 65
    assert (
        advice_cards.importance_percent("Not stated")
        == advice_cards.FALLBACK_IMPORTANCE_PERCENT
    )


def test_demand_percent_keeps_unknown_as_none():
    assert advice_cards.demand_percent({"market_demand": 54}) == 54.0
    assert advice_cards.demand_percent({"market_demand": None}) is None
    assert advice_cards.demand_percent({}) is None


def test_demand_percent_ignores_booleans():
    """True is an int in Python; it is not a recorded demand."""
    assert advice_cards.demand_percent({"market_demand": True}) is None


def test_gap_follows_the_advisor_when_the_evidence_lists_the_skill():
    gap = advice_cards.select_gap(PRIORITIES, "Docker")

    assert gap["skill"] == "Docker"


def test_gap_falls_back_to_job_importance():
    """Required outranks stronger market evidence on a preferred skill."""
    gap = advice_cards.select_gap(PRIORITIES, "SomethingElse")

    assert gap["skill"] == "FastAPI"


def test_gap_is_none_without_priorities():
    assert advice_cards.select_gap([], "Docker") is None


def test_project_follows_the_advisor_when_it_exists():
    project = advice_cards.select_project(PROJECTS, "Todo API")

    assert project["name"] == "Todo API"


def test_project_falls_back_to_the_richest_project():
    project = advice_cards.select_project(PROJECTS, "Unknown")

    assert project["name"] == "CareerGap"


# ============================================================
# PAYLOAD
# ============================================================


def test_cards_carry_evidence_numbers_and_advisor_prose():
    cards = advice_cards.build_advice_cards(RESULTS, ADVICE)

    assert cards["score"] == 62.0
    assert cards["verdict"]["headline"] == "Ready to apply in about six weeks"
    assert cards["gap"] == {
        "skill": "Docker",
        "why": "The postings ask for it and nothing in your projects shows it.",
        "importance": "Preferred",
        "importance_percent": 65,
        "demand_percent": 72.0,
    }
    assert cards["project"]["name"] == "Todo API"


def test_moves_are_capped_at_three_and_blanks_dropped():
    cards = advice_cards.build_advice_cards(
        RESULTS,
        {"moves": ["One", "  ", "Two", "Three", "Four"]},
    )

    assert cards["moves"] == ["One", "Two", "Three"]


def test_missing_prose_is_dropped_not_invented():
    cards = advice_cards.build_advice_cards(RESULTS, {})

    assert cards["verdict"] == {"headline": "", "summary": ""}
    assert cards["standing"] == {"title": "", "body": ""}
    assert cards["moves"] == []
    assert cards["gap"]["why"] == ""
    assert cards["project"]["note"] == ""
    # The evidence side is still fully present.
    assert cards["gap"]["skill"] == "FastAPI"
    assert cards["score"] == 62.0


def test_score_is_clamped_and_non_numeric_scores_drop():
    assert advice_cards.build_advice_cards({"score": 140}, {})["score"] == 100.0
    assert advice_cards.build_advice_cards({"score": "62"}, {})["score"] is None
    assert advice_cards.build_advice_cards({"score": True}, {})["score"] is None


def test_cards_have_content_rejects_an_empty_payload():
    assert advice_cards.cards_have_content({}) is False
    assert (
        advice_cards.cards_have_content(
            {"verdict": {"headline": "", "summary": ""}, "moves": []}
        )
        is False
    )
    assert advice_cards.cards_have_content(
        advice_cards.build_advice_cards(RESULTS, ADVICE)
    )


# ============================================================
# TEXT MIRROR
# ============================================================


def test_text_mirror_reads_as_advice():
    text = advice_cards.render_advice_text(
        advice_cards.build_advice_cards(RESULTS, ADVICE)
    )

    assert "## Where you stand" in text
    assert "Ready to apply in about six weeks" in text
    assert "## Close this gap: Docker" in text
    assert "Recorded market demand: 72%." in text
    assert "- Write the design doc" in text
    assert "## In your projects: Todo API" in text
    assert "None" not in text


def test_text_mirror_says_so_when_demand_is_unknown():
    cards = advice_cards.build_advice_cards(
        {"score": 10, "skill_priorities": PRIORITIES},
        {"gap_skill": "FastAPI"},
    )

    text = advice_cards.render_advice_text(cards)

    assert "no recorded value" in text.lower()
    assert "None" not in text
