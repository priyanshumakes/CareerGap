"""Every field on the analyze form announces what it is.

The two big textareas were named only by their placeholder text. A
placeholder is not a name: a screen reader announced "Paste your resume
or describe your skills and experience" as the field's title, and once
the field held text that title was gone. The visible headings above
them ("Your Resume", "Target Job") said the right thing but were not
connected to anything.

Every other form on the site - profile, settings, login, signup, reset -
already ties its label to its field. The analyze form is the one page a
new visitor starts on, so it was the worst place to be the exception.

The project rows had the same gap for the description field; its
placeholder was doing the naming there too.
"""

import re
from pathlib import Path

import pytest

FRONTEND_DIR = Path(__file__).resolve().parent.parent / "frontend"
INDEX_HTML = FRONTEND_DIR / "index.html"
SCRIPT_JS = FRONTEND_DIR / "script.js"


@pytest.fixture(scope="module")
def index_html() -> str:
    return INDEX_HTML.read_text(encoding="utf-8")


@pytest.fixture(scope="module")
def script_js() -> str:
    return SCRIPT_JS.read_text(encoding="utf-8")


def _tag_for(source: str, element_id: str) -> str:
    """Return the opening tag of the element carrying ``element_id``."""
    match = re.search(r"<[a-zA-Z]+[^>]*\bid=\"" + re.escape(element_id) + r"\"[^>]*>", source)
    assert match is not None, f"no element with id={element_id}"
    return match.group(0)


@pytest.mark.parametrize(
    "element_id, heading_id, heading_text",
    [
        ("resume", "resume-heading", "Your Resume"),
        ("job-description", "job-description-heading", "Target Job"),
    ],
)
def test_main_textareas_are_labelled_by_their_heading(
    index_html: str, element_id: str, heading_id: str, heading_text: str
) -> None:
    tag = _tag_for(index_html, element_id)
    assert f'aria-labelledby="{heading_id}"' in tag, tag

    heading = re.search(
        r"<h3 id=\"" + re.escape(heading_id) + r"\">(.*?)</h3>",
        index_html,
        re.S,
    )
    assert heading is not None, f"no heading with id={heading_id}"
    assert heading.group(1).strip() == heading_text


def test_the_labelling_heading_is_rendered_not_hidden(index_html: str) -> None:
    """A label on a display:none heading names nothing."""
    for heading_id in ("resume-heading", "job-description-heading"):
        heading = re.search(
            r"<h3[^>]*id=\"" + re.escape(heading_id) + r"\"[^>]*>",
            index_html,
        )
        assert heading is not None
        assert "hidden" not in heading.group(0)
        assert "aria-hidden" not in heading.group(0)


def test_placeholders_are_no_longer_the_name(index_html: str) -> None:
    """Both textareas keep their placeholder as a hint, not as their name."""
    for element_id in ("resume", "job-description"):
        tag = _tag_for(index_html, element_id)
        assert "placeholder=" in tag, tag
        assert "aria-labelledby=" in tag, tag


def test_first_project_row_fields_are_named(index_html: str) -> None:
    assert re.search(
        r'<input[^>]*class="project-name"[^>]*aria-label="Project name"', index_html
    )
    assert re.search(
        r'<textarea[^>]*class="project-description"[^>]*aria-label="Project description"',
        index_html,
    )


def test_added_project_rows_are_named(script_js: str) -> None:
    """Rows added by the + button are built in script.js, so they need it too."""
    assert re.search(
        r'class="project-name"\s*\n\s*aria-label="Project name"', script_js
    )
    assert re.search(
        r'class="project-description"\s*\n\s*aria-label="Project description"',
        script_js,
    )


def test_resume_summary_is_labelled_by_its_section_heading(index_html: str) -> None:
    tag = _tag_for(index_html, "resume-summary")
    assert 'aria-labelledby="summary-heading"' in tag, tag
    assert re.search(r'<h4 id="summary-heading">Professional Summary</h4>', index_html)
