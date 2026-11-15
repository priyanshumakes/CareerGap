"""Tests for the Privacy & Terms pages and their entry points.

privacy.html and terms.html are plain reading pages linked from the
main footer and from the signup form's agreement line. These tests
guard the links, the shared legal stylesheet, the theme bootstrap and
the no-inline-script rule (the site CSP does not allow inline scripts).
"""

import re
from pathlib import Path

FRONTEND = Path(__file__).resolve().parent.parent / "frontend"


def _read(name: str) -> str:
    return (FRONTEND / name).read_text(encoding="utf-8")


def test_legal_pages_exist_and_link_each_other():
    for page in ("privacy.html", "terms.html"):
        html = _read(page)
        other = "terms.html" if page == "privacy.html" else "privacy.html"
        assert f'href="{other}"' in html
        assert 'class="legal-content"' in html
        assert "heysharmapriyanshu@gmail.com" in html


def test_legal_pages_use_site_theme_and_footer():
    for page in ("privacy.html", "terms.html"):
        html = _read(page)
        assert 'href="style.css"' in html
        assert 'href="legal.css"' in html
        assert 'src="legal-theme.js"' in html
        assert '<footer class="site-footer">' in html


def test_legal_pages_have_no_inline_scripts():
    """The site CSP allows only self-hosted scripts; keep it that way."""
    for page in ("privacy.html", "terms.html"):
        html = _read(page)
        assert "<script>" not in html
        for match in re.finditer(r"<script[^>]*>", html):
            assert 'src="' in match.group(0)


def test_main_footer_links_legal_pages():
    html = _read("index.html")
    footer = html[html.index('<footer class="site-footer">'):]
    footer = footer[:footer.index("</footer>")]
    assert 'href="privacy.html"' in footer
    assert 'href="terms.html"' in footer


def test_footer_legal_link_style_exists():
    css = _read("style.css")
    assert ".footer-legal" in css


def test_signup_form_links_terms_and_privacy():
    html = _read("signup.html")
    assert 'class="form-agreement"' in html
    agreement = html[html.index('class="form-agreement"'):]
    agreement = agreement[:agreement.index("</p>")]
    assert 'href="terms.html"' in agreement
    assert 'href="privacy.html"' in agreement
    assert "18 or older" in agreement
