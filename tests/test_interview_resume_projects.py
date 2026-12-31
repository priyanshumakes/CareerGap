"""Tests for extracting saved resume projects in Interview Studio.

resume_builder.normalize_content() stores projects inside `sections` with
`type == "projects"` and item fields `title`, `text`, and `bullets`.
Interview Studio previously read a non-existent top-level `projects` key
and fetched the same resume row twice per request.
"""

from pathlib import Path
from unittest.mock import Mock, patch
import re

import pytest
from fastapi.testclient import TestClient

import backend


USER_ID = "11111111-1111-1111-1111-111111111111"
RESUME_ID = "22222222-2222-2222-2222-222222222222"
SESSION_ID = "33333333-3333-3333-3333-333333333333"
AUTH_HEADER = {"Authorization": "Bearer test-access-token"}

FRONTEND_DIR = Path(__file__).resolve().parent.parent / "frontend"

client = TestClient(backend.app)


def _sample_resume():
    return {
        "id": RESUME_ID,
        "plain_text": "Python FastAPI developer",
        "content": {
            "contact": {"full_name": "Ada"},
            "summary": "Backend engineer",
            "sections": [
                {
                    "type": "skills",
                    "heading": "Skills",
                    "items": ["Python", "FastAPI"],
                },
                {
                    "type": "projects",
                    "heading": "Projects",
                    "items": [
                        {
                            "title": "CareerGap",
                            "text": "Analyzes resume skill gaps.",
                            "bullets": ["Built FastAPI endpoints"],
                        },
                        {
                            "title": "LogWatch",
                            "bullets": ["Streams JSON logs", "Alerts on 5xx spikes"],
                        },
                        {
                            "title": "CacheLite",
                            "text": "In-memory TTL cache.",
                        },
                        {
                            "title": "Overflow",
                            "text": "Should be capped by limit=3.",
                        },
                    ],
                },
            ],
        },
    }


@pytest.fixture
def authenticated_user():
    backend.app.dependency_overrides[backend.get_current_user] = lambda: {
        "sub": USER_ID,
        "email": "user@example.com",
    }
    yield
    backend.app.dependency_overrides.pop(backend.get_current_user, None)


def test_extract_resume_projects_reads_structured_sections():
    projects = backend._extract_resume_projects(_sample_resume()["content"])

    assert projects == [
        {
            "name": "CareerGap",
            "description": "Analyzes resume skill gaps. Built FastAPI endpoints",
        },
        {
            "name": "LogWatch",
            "description": "Streams JSON logs Alerts on 5xx spikes",
        },
        {
            "name": "CacheLite",
            "description": "In-memory TTL cache.",
        },
    ]


def test_extract_resume_projects_handles_empty_and_malformed_content():
    assert backend._extract_resume_projects(None) == []
    assert backend._extract_resume_projects({}) == []
    assert backend._extract_resume_projects({"sections": "not-a-list"}) == []
    assert backend._extract_resume_projects({"sections": [{"type": "experience", "items": []}]}) == []


def test_extract_resume_projects_truncates_description_to_500_chars():
    content = {
        "sections": [
            {
                "type": "projects",
                "items": [{"title": "Long", "text": "x" * 700}],
            }
        ]
    }

    projects = backend._extract_resume_projects(content)

    assert len(projects) == 1
    assert len(projects[0]["description"]) == 500


def test_interview_generate_fetches_resume_once_and_passes_projects(
    authenticated_user,
    monkeypatch,
):
    backend.limiter._storage.reset()
    captured = {}

    get_resume_mock = Mock(return_value=_sample_resume())
    monkeypatch.setattr(backend, "get_resume", get_resume_mock)
    monkeypatch.setattr(
        backend,
        "create_interview_session",
        lambda **kwargs: {
            "id": SESSION_ID,
            "mode": "quick",
            "target_role": "Backend Engineer",
            "resume_id": RESUME_ID,
            "status": "pending",
            "created_at": "2026-01-01T00:00:00+00:00",
        },
    )

    async def fake_generate(mode, target_role, resume_text, job_description, projects):
        captured["projects"] = projects
        return [
            backend.InterviewQuestion(type="technical", text="Q1?"),
            backend.InterviewQuestion(type="technical", text="Q2?"),
            backend.InterviewQuestion(type="behavioral", text="Q3?"),
            backend.InterviewQuestion(type="behavioral", text="Q4?"),
            backend.InterviewQuestion(type="project", text="Q5?"),
        ]

    monkeypatch.setattr(backend, "generate_interview_questions", fake_generate)

    mock_profile_resp = Mock(ok=True)
    mock_profile_resp.json.return_value = []

    with patch("backend.requests.get", return_value=mock_profile_resp):
        response = client.post(
            "/interview/generate",
            headers=AUTH_HEADER,
            json={
                "mode": "quick",
                "target_role": "Backend Engineer",
                "resume_id": RESUME_ID,
            },
        )

    assert response.status_code == 200
    assert get_resume_mock.call_count == 1
    assert [p["name"] for p in captured["projects"]] == [
        "CareerGap",
        "LogWatch",
        "CacheLite",
    ]


def test_profile_password_button_resets_after_success():
    source = (FRONTEND_DIR / "profile.js").read_text(encoding="utf-8")
    compact = re.sub(r"\s+", "", source)

    assert "}finally{if(updatePasswordButton){updatePasswordButton.disabled=false;updatePasswordButton.textContent=\"UpdatePassword\";}}" in compact


def test_auth_forms_catch_thrown_supabase_errors():
    for name in ("profile.js", "reset-password.js", "login.js", "signup.js"):
        source = (FRONTEND_DIR / name).read_text(encoding="utf-8")
        assert "catch (thrown)" in source, f"{name} should catch thrown Supabase auth errors"
