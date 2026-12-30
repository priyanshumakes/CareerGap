"""A keyword keeps its word on a phone.

The job-description keyword row holds a term, an importance badge and a
count. At phone widths the term was given whatever the badge and count
left over, and overflow-wrap: anywhere then broke the skill itself to fit,
so a 360px phone showed "Pyth/on", "Reac/t" and "Typ/eS/cri/pt". The term
keeps its word whole now and the row wraps instead.
"""

from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent / "frontend"
STYLE_CSS = ROOT / "style.css"


def test_keyword_term_no_longer_breaks_mid_word_on_phones() -> None:
    css = STYLE_CSS.read_text(encoding="utf-8")
    start = css.index("The keyword row is a term, a badge and a count")
    block = css[start : start + 900]
    assert "@media (max-width: 700px)" in block
    assert "flex-wrap: wrap" in block
    assert "overflow-wrap: break-word" in block
    assert "margin-left: auto" in block


def test_the_desktop_term_rule_is_untouched() -> None:
    css = STYLE_CSS.read_text(encoding="utf-8")
    assert ".ats-term {\n\n    flex: 1;" in css
