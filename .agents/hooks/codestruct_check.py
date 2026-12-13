"""Antigravity PostToolUse hook for CodeStruct structural complexity checks."""

from __future__ import annotations

import json
import os
import sys
import urllib.error
import urllib.request
from pathlib import Path

SUPPORTED_EXTENSIONS = {".js", ".jsx", ".ts", ".tsx"}
MAX_FILE_BYTES = 512 * 1024
DEFAULT_API_URL = "https://codestruct-np2e.onrender.com/api/analyze"
REQUEST_TIMEOUT_SECONDS = 15
PATH_ARG_KEYS = ("Path", "path", "file_path", "TargetFile")


def _fail_open() -> int:
    print("{}")
    return 0


def _extract_file_path(payload: dict) -> Path | None:
    tool_call = payload.get("toolCall")
    if not isinstance(tool_call, dict):
        return None
    args = tool_call.get("args")
    if not isinstance(args, dict):
        return None

    raw_path = None
    for key in PATH_ARG_KEYS:
        val = args.get(key)
        if isinstance(val, str) and val.strip():
            raw_path = val.strip()
            break

    if not raw_path:
        return None

    candidate = Path(raw_path)
    if not candidate.is_absolute():
        cwd = payload.get("cwd")
        if isinstance(cwd, str) and cwd.strip():
            candidate = Path(cwd.strip()) / candidate
    return candidate


def _format_alert(path: Path, result: dict) -> str:
    probs = result.get("probabilities") or {}
    unstructured_prob = probs.get("unstructured")
    prob_str = (
        f"{unstructured_prob * 100:.1f}%"
        if isinstance(unstructured_prob, (int, float))
        else "N/A"
    )
    summary = result.get("summary") or "File classified as Unstructured."

    lines = [
        "File saved successfully.",
        "",
        f"[CodeStruct Restructure Alert] {path.name} may need restructuring "
        f"(Unstructured probability: {prob_str}).",
        f"Summary: {summary}",
    ]

    issues = result.get("issues")
    if isinstance(issues, list) and issues:
        lines.append("Top indicators:")
        for issue in issues[:5]:
            if not isinstance(issue, dict):
                continue
            title = issue.get("title") or issue.get("metric") or "Indicator"
            description = issue.get("description") or ""
            severity = issue.get("severity")
            prefix = f"[{severity.upper()}] " if isinstance(severity, str) and severity else ""
            if description:
                lines.append(f"- {prefix}{title}: {description}")
            else:
                lines.append(f"- {prefix}{title}")

    lines.append(
        "Recommendation: Consider refactoring this file into smaller, cohesive modules/functions "
        "before adding more features."
    )
    return "\n".join(lines)


def main() -> int:
    try:
        raw_stdin = sys.stdin.read()
        if not raw_stdin.strip():
            return _fail_open()
        payload = json.loads(raw_stdin)
    except Exception:
        return _fail_open()

    if not isinstance(payload, dict) or payload.get("error"):
        return _fail_open()

    file_path = _extract_file_path(payload)
    if file_path is None:
        return _fail_open()

    if file_path.suffix.lower() not in SUPPORTED_EXTENSIONS:
        return _fail_open()

    try:
        if not file_path.is_file():
            return _fail_open()
        file_size = file_path.stat().st_size
        if file_size == 0 or file_size > MAX_FILE_BYTES:
            return _fail_open()
        source = file_path.read_text(encoding="utf-8")
    except Exception:
        return _fail_open()

    if not source.strip():
        return _fail_open()

    api_url = os.environ.get("CODESTRUCT_API_URL", DEFAULT_API_URL)
    body = json.dumps({"code": source, "filename": file_path.name}).encode("utf-8")
    req = urllib.request.Request(
        api_url,
        data=body,
        headers={"Content-Type": "application/json", "Accept": "application/json"},
        method="POST",
    )

    try:
        with urllib.request.urlopen(req, timeout=REQUEST_TIMEOUT_SECONDS) as resp:
            if resp.status != 200:
                return _fail_open()
            result = json.loads(resp.read().decode("utf-8"))
    except (urllib.error.URLError, urllib.error.HTTPError, TimeoutError, json.JSONDecodeError, OSError):
        return _fail_open()

    if isinstance(result, dict) and result.get("classification") == "Unstructured":
        alert_text = _format_alert(file_path, result)
        print(json.dumps({"overwriteResult": alert_text}))
        return 0

    return _fail_open()


if __name__ == "__main__":
    raise SystemExit(main())
