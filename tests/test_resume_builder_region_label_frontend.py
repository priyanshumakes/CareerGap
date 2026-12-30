"""The resume workspace is announced with its own name.

The section pointed aria-labelledby at "resume-builder-heading", an id no
element carried, so a screen reader entered the Resume Builder with an
empty region name. Its hero title now carries that id, the same way the
Interview Studio hero carries its own.
"""

from pathlib import Path

INDEX = Path(__file__).resolve().parent.parent / "frontend" / "index.html"


def test_every_workspace_region_label_resolves() -> None:
    html = INDEX.read_text(encoding="utf-8")

    for section_id in ("interview-studio-heading", "resume-builder-heading"):
        assert f'id="{section_id}"' in html, f"{section_id} is referenced but not defined"
        assert f'aria-labelledby="{section_id}"' in html


def test_the_resume_builder_heading_keeps_its_words() -> None:
    html = INDEX.read_text(encoding="utf-8")
    start = html.index('id="resume-builder-heading"')
    block = html[start : start + 220]
    assert "Your<br>" in block
    assert "resumes." in block
