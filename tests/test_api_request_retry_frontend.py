"""
Tests for the transient-failure retry in frontend/script.js apiRequest.

The backend answers 503 ("Authentication service is temporarily
unavailable") when its Supabase auth confirmation hiccups, and a
dropped connection makes fetch reject with a TypeError. Both are
transient: for idempotent methods (GET/HEAD) apiRequest waits a
short delay and retries once. Writes are never retried, real server
answers (4xx/other 5xx) are not retried, and a persistent 503 still
surfaces the server's message after the retry.

Mirrors the Node harness in test_api_request_timeout_frontend.py.
"""

import subprocess
from pathlib import Path

SCRIPT_JS = Path(__file__).resolve().parent.parent / "frontend" / "script.js"


def _extract_braced_block(source: str, start_marker: str) -> str:
    """Return the source block that opens after ``start_marker`` and
    closes with its matching brace, skipping strings and comments."""
    start = source.index(start_marker)
    open_idx = source.index(") {", start) + 1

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
            i += 2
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


_NODE_HARNESS = r"""
'use strict';

const API_BASE_URL = 'https://api.example.test';
async function getAccessToken() { return 'fake-token'; }

let fetchCalls = [];
// behaviours[i]: what the (i+1)-th fetch does:
//   {status, body}  -> resolve with a canned response
//   'network-error' -> reject with a TypeError, like a dropped connection
let behaviours = [];

function fetch(url, options) {
    fetchCalls.push({ url, method: (options.method ?? 'GET').toUpperCase() });
    const behaviour = behaviours[fetchCalls.length - 1] ?? { status: 200, body: { done: true } };
    if (behaviour === 'network-error') {
        return Promise.reject(new TypeError('fetch failed'));
    }
    return Promise.resolve({
        ok: behaviour.status >= 200 && behaviour.status < 300,
        status: behaviour.status,
        json: async () => behaviour.body,
    });
}

__API_REQUEST_SOURCE__

(async () => {
    const scenario = process.argv[2];
    const fast = { retryDelay: 1, timeout: 5000 };

    if (scenario === 'get-retries-on-503-then-succeeds') {
        behaviours = [
            { status: 503, body: { detail: 'Authentication service is temporarily unavailable. Please try again.' } },
            { status: 200, body: { done: true } },
        ];
        const result = await apiRequest('/resumes', fast, false);
        if (!result || result.done !== true) {
            throw new Error('expected the retry result to be returned');
        }
        if (fetchCalls.length !== 2) {
            throw new Error(`expected 2 fetch calls, saw ${fetchCalls.length}`);
        }
        return;
    }

    if (scenario === 'get-retries-on-network-error-then-succeeds') {
        behaviours = ['network-error', { status: 200, body: { done: true } }];
        const result = await apiRequest('/resumes', fast, false);
        if (!result || result.done !== true) {
            throw new Error('expected the retry result to be returned');
        }
        if (fetchCalls.length !== 2) {
            throw new Error(`expected 2 fetch calls, saw ${fetchCalls.length}`);
        }
        return;
    }

    if (scenario === 'post-never-retries-on-503') {
        behaviours = [{ status: 503, body: { detail: 'temporarily unavailable' } }];
        let threw = false;
        try {
            await apiRequest('/resumes', { ...fast, method: 'POST' }, false);
        } catch (error) {
            threw = true;
            if (!/temporarily unavailable/.test(error.message)) {
                throw new Error(`expected server detail, saw ${error.message}`);
            }
        }
        if (!threw) {
            throw new Error('expected the POST 503 to throw');
        }
        if (fetchCalls.length !== 1) {
            throw new Error(`expected exactly 1 fetch call, saw ${fetchCalls.length}`);
        }
        return;
    }

    if (scenario === 'persistent-503-surfaced-after-one-retry') {
        behaviours = [
            { status: 503, body: { detail: 'Authentication service is temporarily unavailable. Please try again.' } },
            { status: 503, body: { detail: 'Authentication service is temporarily unavailable. Please try again.' } },
            { status: 200, body: { done: true } },
        ];
        let threw = false;
        try {
            await apiRequest('/resumes', fast, false);
        } catch (error) {
            threw = true;
            if (!/temporarily unavailable/.test(error.message)) {
                throw new Error(`expected server detail, saw ${error.message}`);
            }
        }
        if (!threw) {
            throw new Error('expected a persistent 503 to throw');
        }
        if (fetchCalls.length !== 2) {
            throw new Error(`expected exactly 2 fetch calls, saw ${fetchCalls.length}`);
        }
        return;
    }

    if (scenario === 'other-5xx-not-retried') {
        behaviours = [{ status: 500, body: { detail: 'boom' } }];
        let threw = false;
        try {
            await apiRequest('/resumes', fast, false);
        } catch (error) {
            threw = true;
            if (!/boom/.test(error.message)) {
                throw new Error(`expected server detail, saw ${error.message}`);
            }
        }
        if (!threw) {
            throw new Error('expected the 500 to throw');
        }
        if (fetchCalls.length !== 1) {
            throw new Error(`expected exactly 1 fetch call, saw ${fetchCalls.length}`);
        }
        return;
    }

    if (scenario === 'retry-waits-before-second-call') {
        behaviours = [
            { status: 503, body: { detail: 'down' } },
            { status: 200, body: { done: true } },
        ];
        const started = Date.now();
        await apiRequest('/resumes', { retryDelay: 150, timeout: 5000 }, false);
        const elapsed = Date.now() - started;
        if (elapsed < 140) {
            throw new Error(`expected the retry delay, saw ${elapsed}ms`);
        }
        return;
    }

    throw new Error(`unknown scenario ${scenario}`);
})().catch((error) => {
    console.error(error);
    process.exit(1);
});
"""


def _build_node_script() -> str:
    source = SCRIPT_JS.read_text(encoding="utf-8")
    api_request_source = _extract_braced_block(
        source, "async function apiRequest("
    )
    return _NODE_HARNESS.replace("__API_REQUEST_SOURCE__", api_request_source)


def _run_scenario(tmp_path: Path, scenario: str) -> None:
    script = tmp_path / "api_request_retry_scenario.cjs"
    script.write_text(_build_node_script(), encoding="utf-8")
    result = subprocess.run(
        ["node", str(script), scenario],
        capture_output=True,
        text=True,
        timeout=30,
    )
    assert result.returncode == 0, (
        f"scenario {scenario} failed:\n{result.stdout}\n{result.stderr}"
    )


def test_default_retry_delay_is_short():
    """The automatic retry delay defaults to a short, bounded pause."""
    source = SCRIPT_JS.read_text(encoding="utf-8")
    api_request_source = _extract_braced_block(
        source, "async function apiRequest("
    )
    assert "options.retryDelay ?? 2000" in api_request_source


def test_get_retries_once_on_503(tmp_path):
    _run_scenario(tmp_path, "get-retries-on-503-then-succeeds")


def test_get_retries_once_on_network_error(tmp_path):
    _run_scenario(tmp_path, "get-retries-on-network-error-then-succeeds")


def test_post_is_never_retried_on_503(tmp_path):
    _run_scenario(tmp_path, "post-never-retries-on-503")


def test_persistent_503_is_surfaced_after_one_retry(tmp_path):
    _run_scenario(tmp_path, "persistent-503-surfaced-after-one-retry")


def test_other_5xx_is_not_retried(tmp_path):
    _run_scenario(tmp_path, "other-5xx-not-retried")


def test_retry_waits_before_second_call(tmp_path):
    _run_scenario(tmp_path, "retry-waits-before-second-call")
