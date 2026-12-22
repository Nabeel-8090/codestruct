"""Antigravity PostToolUse hook for universal multi-language CodeStruct SDA/SOLID checks."""

from __future__ import annotations

import json
import os
import sys
import urllib.error
import urllib.request
from pathlib import Path

SKIP_EXTENSIONS = {
    ".png", ".jpg", ".jpeg", ".gif", ".webp", ".bmp", ".ico", ".svg",
    ".pdf", ".zip", ".tar", ".gz", ".7z", ".rar",
    ".exe", ".dll", ".so", ".dylib", ".bin", ".o", ".obj", ".class",
    ".pyc", ".pyo", ".whl", ".wasm",
    ".mp3", ".mp4", ".wav", ".avi", ".mov",
    ".woff", ".woff2", ".ttf", ".eot",
    ".csv", ".tsv", ".parquet", ".sqlite", ".db", ".joblib", ".pkl", ".pt", ".onnx",
    ".json", ".jsonl", ".yaml", ".yml", ".toml", ".ini", ".cfg", ".xml", ".lock",
    ".md", ".markdown", ".rst", ".txt", ".log", ".env", ".map",
    ".css", ".scss", ".sass", ".less", ".html", ".htm",
}
SKIP_COMPOUND_SUFFIXES = (".min.js", ".min.css", ".d.ts")
SKIP_DIR_NAMES = {
    "node_modules", "dist", "build", ".git", "__pycache__",
    "vendor", ".next", "target", ".venv", "venv",
}
MAX_FILE_BYTES = 512 * 1024
DEFAULT_API_URL = "https://codestruct-np2e.onrender.com/api/analyze"
DEFAULT_FLAG_THRESHOLD = 0.60
REQUEST_TIMEOUT_SECONDS = 12
PATH_ARG_KEYS = ("Path", "path", "file_path", "TargetFile")


def _get_flag_threshold() -> float:
    raw = os.environ.get("CODESTRUCT_FLAG_THRESHOLD")
    if raw is None or not raw.strip():
        return DEFAULT_FLAG_THRESHOLD
    try:
        val = float(raw.strip())
    except ValueError:
        return DEFAULT_FLAG_THRESHOLD
    return min(0.95, max(0.10, val))


def _fail_open() -> int:
    print("{}")
    return 0


def _should_analyze_path(path: Path) -> bool:
    if any(part in SKIP_DIR_NAMES for part in path.parts):
        return False
    name_lower = path.name.lower()
    if any(name_lower.endswith(suf) for suf in SKIP_COMPOUND_SUFFIXES):
        return False
    ext = path.suffix.lower()
    if ext in SKIP_EXTENSIONS:
        return False
    if not ext:
        # Allow extensionless scripts only when they have a shebang line
        try:
            with path.open("rb") as fh:
                return fh.read(2) == b"#!"
        except OSError:
            return False
    return True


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


def _is_flagged(result: dict, threshold: float = DEFAULT_FLAG_THRESHOLD) -> bool:
    probs = result.get("probabilities")
    if isinstance(probs, dict):
        unstructured_prob = probs.get("unstructured")
        if isinstance(unstructured_prob, (int, float)):
            return float(unstructured_prob) >= threshold
    flagged = result.get("flagged")
    if isinstance(flagged, bool):
        return flagged
    return result.get("classification") == "Unstructured"


def _format_alert(path: Path, result: dict, threshold: float = DEFAULT_FLAG_THRESHOLD) -> str:
    probs = result.get("probabilities") or {}
    unstructured_prob = probs.get("unstructured")
    prob_str = (
        f"{unstructured_prob * 100:.1f}%"
        if isinstance(unstructured_prob, (int, float))
        else "N/A"
    )
    summary = result.get("summary") or "File classified as Unstructured."
    language = result.get("language") or ""
    lang_tag = f" [{language}]" if isinstance(language, str) and language else ""

    lines = [
        "File saved successfully.",
        "",
        f"[CodeStruct Restructure Alert]{lang_tag} {path.name} needs architectural restructuring "
        f"(Unstructured probability: {prob_str}, threshold: {round(threshold * 100)}%).",
        f"Summary: {summary}",
    ]

    issues = result.get("issues")
    if isinstance(issues, list) and issues:
        lines.append("Top SDA/SOLID indicators:")
        for issue in issues[:6]:
            if not isinstance(issue, dict):
                continue
            category = issue.get("category")
            severity = issue.get("severity")
            title = issue.get("title") or issue.get("metric") or "Indicator"
            description = issue.get("description") or ""
            recommendation = issue.get("recommendation") or ""
            tags = []
            if isinstance(category, str) and category:
                tags.append(category.upper())
            if isinstance(severity, str) and severity:
                tags.append(severity.upper())
            prefix = f"[{' / '.join(tags)}] " if tags else ""
            entry = f"- {prefix}{title}"
            if description:
                entry += f": {description}"
            if recommendation:
                entry += f" Fix: {recommendation}"
            lines.append(entry)

    restructure_prompt = result.get("restructure_prompt")
    if isinstance(restructure_prompt, str) and restructure_prompt.strip():
        lines.append("")
        lines.append("Suggested Refactor Instructions:")
        lines.append(restructure_prompt.strip())
    else:
        lines.append(
            "Recommendation: Refactor this file using SOLID principles, clear layer separation, "
            "and focused cohesive modules before adding more features."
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

    try:
        if not file_path.is_file():
            return _fail_open()
        if not _should_analyze_path(file_path):
            return _fail_open()
        file_size = file_path.stat().st_size
        if file_size == 0 or file_size > MAX_FILE_BYTES:
            return _fail_open()
        source = file_path.read_text(encoding="utf-8", errors="replace")
    except Exception:
        return _fail_open()

    if not source.strip():
        return _fail_open()

    api_url = os.environ.get("CODESTRUCT_API_URL", DEFAULT_API_URL)
    threshold = _get_flag_threshold()
    body = json.dumps({
        "code": source,
        "filename": file_path.name,
        "flag_threshold": threshold,
    }).encode("utf-8")
    req = urllib.request.Request(
        api_url,
        data=body,
        headers={"Content-Type": "application/json", "Accept": "application/json"},
        method="POST",
    )

    result = None
    for attempt in range(2):
        try:
            with urllib.request.urlopen(req, timeout=REQUEST_TIMEOUT_SECONDS) as resp:
                if resp.status != 200:
                    return _fail_open()
                result = json.loads(resp.read().decode("utf-8"))
            break
        except urllib.error.HTTPError as exc:
            if exc.code in (502, 503, 504) and attempt == 0:
                continue
            return _fail_open()
        except (urllib.error.URLError, TimeoutError, json.JSONDecodeError, OSError):
            return _fail_open()

    # Silent-when-accurate: emit alert ONLY when probability meets/exceeds configured threshold.
    if isinstance(result, dict) and _is_flagged(result, threshold):
        alert_text = _format_alert(file_path, result, threshold)
        print(json.dumps({"overwriteResult": alert_text}))
        return 0

    return _fail_open()


if __name__ == "__main__":
    raise SystemExit(main())
