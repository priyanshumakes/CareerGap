"""The Saved Analyses band button keeps its label on one line.

On the Saved Analyses view a phone also carries the analysis rail on
the left, so the band gets about 326px at 412 and about 274px at 360.
With the desktop button padding, "Previous Analyses" broke into two
lines at 360 and the button turned into a tall pill. The label is one
action, so it stays one line and the button tightens instead.
"""

import re
from pathlib import Path

CRAFT_CSS = Path(__file__).resolve().parent.parent / "frontend" / "craft.css"


def test_results_band_button_never_wraps() -> None:
    css = CRAFT_CSS.read_text(encoding="utf-8")
    phone = re.search(
        r"@media \(max-width: 700px\) \{\s*\n\s*\.results-header\.cg-hero-band \.hero-button \{([^}]*)\}",
        css,
    )
    assert phone is not None, "no phone rule for the results band button"
    block = phone.group(1)
    assert "white-space: nowrap" in block
    assert "max-width: 100%" in block
    assert "font-size: 0.95rem" in block


def test_very_narrow_band_button_tightens_again() -> None:
    css = CRAFT_CSS.read_text(encoding="utf-8")
    narrow = re.search(
        r"@media \(max-width: 380px\) \{\s*\n\s*\.results-header\.cg-hero-band \.hero-button \{([^}]*)\}",
        css,
    )
    assert narrow is not None, "no 380px rule for the results band button"
    block = narrow.group(1)
    assert "font-size: 0.88rem" in block


def test_the_other_band_buttons_are_untouched() -> None:
    """The tightening is scoped to the results band; the other two keep
    the desktop button metrics."""
    css = CRAFT_CSS.read_text(encoding="utf-8")
    pattern = r"(?<!\.results-header)\.cg-hero-band \.hero-button \{([^}]*)\}"
    for block in re.findall(pattern, css):
        assert "white-space: nowrap" not in block
        assert "font-size: 0.95rem" not in block
