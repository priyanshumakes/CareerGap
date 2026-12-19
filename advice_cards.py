"""Build the signal-card payload for the AI career advice section.

The deterministic CareerGap analysis stays the source of truth for every
number on the card: the score, the gap skill, job importance and the
recorded market demand are all read from the analysis result. The advisor
only supplies prose.

Nothing is invented to fill a hole. A field the advisor left out is
dropped, and the section renders the rest, so a partial model answer still
shows a truthful card instead of a plausible guess.
"""


IMPORTANCE_PERCENT = {
    "required": 100,
    "preferred": 65,
}

IMPORTANCE_RANK = {
    "required": 3,
    "preferred": 2,
}

# Importance the parser did not recognise is a low band, never zero:
# the job still lists the skill, the analysis just could not grade it.
FALLBACK_IMPORTANCE_PERCENT = 35

MAX_MOVES = 3
MAX_TEXT = 400
MAX_MOVE = 160


def _clean(value, limit=MAX_TEXT):
    """Collapse whitespace and bound length; non-strings carry no advice."""
    if not isinstance(value, str):
        return ""
    return " ".join(value.split())[:limit].strip()


def _importance_key(importance):
    return str(importance or "").strip().lower()


def _demand_value(demand):
    if isinstance(demand, bool) or not isinstance(demand, (int, float)):
        return -1.0
    return float(demand)


def importance_percent(importance):
    """Map job importance onto the bar, as a 0-100 number."""
    return IMPORTANCE_PERCENT.get(
        _importance_key(importance),
        FALLBACK_IMPORTANCE_PERCENT,
    )


def demand_percent(priority):
    """Recorded market demand as a 0-100 number, or None when unknown."""
    demand = _demand_value(priority.get("market_demand"))

    if demand < 0:
        return None

    return max(0.0, min(100.0, demand))


def _priority_rank(priority):
    return (
        IMPORTANCE_RANK.get(_importance_key(priority.get("importance")), 1),
        _demand_value(priority.get("market_demand")),
    )


def select_gap(priorities, preferred=None):
    """Pick the gap card's skill.

    The advisor's choice wins when the evidence lists it; otherwise the
    strongest priority does, ranked by job importance and then by
    recorded market demand.
    """
    candidates = [
        priority
        for priority in priorities or []
        if isinstance(priority, dict) and _clean(priority.get("skill"))
    ]

    if not candidates:
        return None

    wanted = _clean(preferred).lower()

    if wanted:
        for priority in candidates:
            if _clean(priority.get("skill")).lower() == wanted:
                return priority

    return max(candidates, key=_priority_rank)


def select_project(project_analysis, preferred=None):
    """Pick the project card's project.

    The advisor's choice wins when the evidence lists it; otherwise the
    project that already demonstrates the most skills does.
    """
    projects = [
        project
        for project in project_analysis or []
        if isinstance(project, dict) and _clean(project.get("name"))
    ]

    if not projects:
        return None

    wanted = _clean(preferred).lower()

    if wanted:
        for project in projects:
            if _clean(project.get("name")).lower() == wanted:
                return project

    return max(projects, key=lambda project: len(project.get("skills") or []))


def _moves(advice):
    """Up to three non-empty actions, in the advisor's order."""
    raw = advice.get("moves")

    if isinstance(raw, str):
        raw = [raw]

    if not isinstance(raw, list):
        return []

    moves = [_clean(move, MAX_MOVE) for move in raw]

    return [move for move in moves if move][:MAX_MOVES]


def _score(value):
    if isinstance(value, bool) or not isinstance(value, (int, float)):
        return None

    return max(0.0, min(100.0, float(value)))


def build_advice_cards(results, advice):
    """Merge the deterministic evidence with the advisor's prose.

    Returns the payload the frontend renders. Every value is either taken
    from the analysis or from the advisor; none is derived from nothing.
    """
    results = results if isinstance(results, dict) else {}
    advice = advice if isinstance(advice, dict) else {}

    gap_priority = select_gap(
        results.get("skill_priorities"),
        advice.get("gap_skill"),
    )

    gap = None

    if gap_priority is not None:
        gap = {
            "skill": _clean(gap_priority.get("skill")),
            "why": _clean(advice.get("gap_why")),
            "importance": _clean(gap_priority.get("importance")),
            "importance_percent": importance_percent(
                gap_priority.get("importance")
            ),
            "demand_percent": demand_percent(gap_priority),
        }

    project_match = select_project(
        results.get("project_analysis"),
        advice.get("project_name"),
    )

    project = None

    if project_match is not None:
        project = {
            "name": _clean(project_match.get("name")),
            "note": _clean(advice.get("project_note")),
        }

    return {
        "score": _score(results.get("score")),
        "verdict": {
            "headline": _clean(advice.get("verdict_headline"), 120),
            "summary": _clean(advice.get("verdict_summary")),
        },
        "standing": {
            "title": _clean(advice.get("standing_title"), 160),
            "body": _clean(advice.get("standing_body")),
        },
        "gap": gap,
        "moves": _moves(advice),
        "project": project,
    }


def cards_have_content(cards):
    """True when the card payload carries anything worth rendering."""
    if not isinstance(cards, dict):
        return False

    verdict = cards.get("verdict") or {}
    standing = cards.get("standing") or {}

    return any(
        (
            _clean(verdict.get("headline")),
            _clean(verdict.get("summary")),
            _clean(standing.get("title")),
            _clean(standing.get("body")),
            cards.get("gap"),
            cards.get("moves"),
        )
    )


def _demand_sentence(gap):
    demand = gap.get("demand_percent")

    if demand is None:
        return "Recorded market demand: no recorded value."

    return "Recorded market demand: " + str(round(demand)) + "%."


def render_advice_text(cards):
    """Plain-text mirror of the cards.

    Kept so an older client, and a saved analysis opened in the history
    view, still shows the advice as text. The markdown renderer already
    understands "## " headings and "- " bullets.
    """
    if not isinstance(cards, dict):
        return ""

    lines = []
    verdict = cards.get("verdict") or {}
    standing = cards.get("standing") or {}
    gap = cards.get("gap") or {}
    project = cards.get("project") or {}

    headline = _clean(verdict.get("headline"))
    summary = _clean(verdict.get("summary"))

    if headline or summary:
        lines.append("## Where you stand")

        if headline:
            lines.append("**" + headline + "**")

        if summary:
            lines.append(summary)

        lines.append("")

    if _clean(standing.get("title")) or _clean(standing.get("body")):
        parts = [
            part
            for part in (
                _clean(standing.get("title")),
                _clean(standing.get("body")),
            )
            if part
        ]
        lines.append(" ".join(parts))
        lines.append("")

    if gap.get("skill"):
        lines.append("## Close this gap: " + _clean(gap.get("skill")))

        if gap.get("why"):
            lines.append(_clean(gap.get("why")))

        importance = _clean(gap.get("importance"))
        evidence = (
            "Job importance: " + (importance or "not stated") + "."
        )
        lines.append(evidence + " " + _demand_sentence(gap))
        lines.append("")

    moves = cards.get("moves") or []

    if moves:
        lines.append("## Do this week")

        for move in moves:
            lines.append("- " + _clean(move, MAX_MOVE))

        lines.append("")

    if project.get("name") and _clean(project.get("note")):
        lines.append("## In your projects: " + _clean(project.get("name")))
        lines.append(_clean(project.get("note")))

    return "\n".join(lines).strip()
