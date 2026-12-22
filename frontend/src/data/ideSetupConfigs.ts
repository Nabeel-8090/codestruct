export type IdeKey = "antigravity" | "claude_code" | "codex";
export type EndpointMode = "hosted" | "local";

export const HOSTED_API_URL = "https://codestruct-np2e.onrender.com/api/analyze";
export const LOCAL_API_URL = "http://127.0.0.1:8000/api/analyze";
export const REPO_URL = "https://github.com/Nabeel-8090/codestruct.git";

export interface IdeSetupMeta {
  id: IdeKey;
  name: string;
  tagline: string;
  configPath: string;
  scriptPath: string;
  hookConfigJson: string;
  activationNote: string;
}

export const IDE_LIST: IdeSetupMeta[] = [
  {
    id: "antigravity",
    name: "Antigravity",
    tagline: "Workspace PostToolUse hook via .agents/",
    configPath: ".agents/hooks.json",
    scriptPath: ".agents/hooks/codestruct_check.py",
    hookConfigJson: `{
  "codestruct-check": {
    "PostToolUse": [
      {
        "matcher": "write_file|edit_file",
        "hooks": [
          {
            "type": "command",
            "command": "python hooks/codestruct_check.py",
            "timeout": 20
          }
        ]
      }
    ]
  }
}`,
    activationNote:
      "Antigravity discovers .agents/hooks.json automatically from your workspace root. On macOS/Linux, change python to python3 if needed.",
  },
  {
    id: "claude_code",
    name: "Claude Code",
    tagline: "Project/global hook via .claude/settings.json",
    configPath: ".claude/settings.json",
    scriptPath: ".claude/hooks/codestruct_check.py",
    hookConfigJson: `{
  "hooks": {
    "PostToolUse": [
      {
        "matcher": "Write|Edit",
        "hooks": [
          {
            "type": "command",
            "command": "python3 .claude/hooks/codestruct_check.py"
          }
        ]
      }
    ]
  }
}`,
    activationNote:
      "Place in your project's .claude/settings.json (or ~/.claude/settings.json globally). On Windows, change python3 to python if needed.",
  },
  {
    id: "codex",
    name: "Codex",
    tagline: "Patch & file-edit hook via .codex/hooks.json",
    configPath: ".codex/hooks.json",
    scriptPath: ".codex/hooks/codestruct_check.py",
    hookConfigJson: `{
  "hooks": {
    "PostToolUse": [
      {
        "matcher": "apply_patch|Write|Edit",
        "hooks": [
          {
            "type": "command",
            "command": "python3 .codex/hooks/codestruct_check.py",
            "timeout": 20
          }
        ]
      }
    ]
  }
}`,
    activationNote:
      "Place in .codex/hooks.json (or ~/.codex/hooks.json). Run /hooks inside Codex once to review and trust the project hook.",
  },
];

export function getApiUrl(mode: EndpointMode): string {
  return mode === "local" ? LOCAL_API_URL : HOSTED_API_URL;
}

export function getIdeMeta(ide: IdeKey): IdeSetupMeta {
  return IDE_LIST.find((item) => item.id === ide) ?? IDE_LIST[0];
}

const SHARED_ALERT_HELPERS = `SKIP_EXTENSIONS = {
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
MAX_FILE_BYTES = 512 * 1024
REQUEST_TIMEOUT_SECONDS = 15


def fail_open() -> int:
    print("{}")
    return 0


def should_analyze_path(file_path: Path) -> bool:
    name_lower = file_path.name.lower()
    if any(name_lower.endswith(suf) for suf in SKIP_COMPOUND_SUFFIXES):
        return False
    ext = file_path.suffix.lower()
    if ext in SKIP_EXTENSIONS:
        return False
    if not ext:
        try:
            with file_path.open("rb") as fh:
                return fh.read(2) == b"#!"
        except OSError:
            return False
    return True


def resolve_candidate(raw_path: str, cwd: object) -> Path:
    candidate = Path(raw_path)
    if not candidate.is_absolute() and isinstance(cwd, str) and cwd.strip():
        return Path(cwd.strip()) / candidate
    return candidate


def get_flag_threshold() -> float:
    raw = os.environ.get("CODESTRUCT_FLAG_THRESHOLD")
    if raw is None or not raw.strip():
        return DEFAULT_FLAG_THRESHOLD
    try:
        return min(0.95, max(0.10, float(raw.strip())))
    except ValueError:
        return DEFAULT_FLAG_THRESHOLD


def is_flagged(result: dict, threshold: float = DEFAULT_FLAG_THRESHOLD) -> bool:
    probs = result.get("probabilities")
    if isinstance(probs, dict):
        unstructured = probs.get("unstructured")
        if isinstance(unstructured, (int, float)):
            return float(unstructured) >= threshold
    flagged = result.get("flagged")
    if isinstance(flagged, bool):
        return flagged
    return result.get("classification") == "Unstructured"


def format_alert(path: Path, result: dict, threshold: float = DEFAULT_FLAG_THRESHOLD) -> str:
    probs = result.get("probabilities") or {}
    unstructured = probs.get("unstructured")
    prob_str = f"{unstructured * 100:.1f}%" if isinstance(unstructured, (int, float)) else "N/A"
    summary = result.get("summary") or "File classified as Unstructured."
    language = result.get("language") or ""
    lang_tag = f" [{language}]" if isinstance(language, str) and language else ""

    lines = [
        f"[CodeStruct Restructure Alert]{lang_tag} {path.name} needs architectural restructuring (Unstructured probability: {prob_str}, threshold: {round(threshold * 100)}%).",
        f"Summary: {summary}",
    ]
    issues = result.get("issues")
    if isinstance(issues, list) and issues:
        lines.append("Top SDA/SOLID indicators:")
        for issue in issues[:6]:
            if isinstance(issue, dict):
                cat = issue.get("category")
                sev = issue.get("severity")
                title = issue.get("title") or issue.get("metric") or "Indicator"
                desc = issue.get("description") or ""
                rec = issue.get("recommendation") or ""
                tags = []
                if isinstance(cat, str) and cat:
                    tags.append(cat.upper())
                if isinstance(sev, str) and sev:
                    tags.append(sev.upper())
                tag = f"[{' / '.join(tags)}] " if tags else ""
                entry = f"- {tag}{title}: {desc}" if desc else f"- {tag}{title}"
                if rec:
                    entry += f" Fix: {rec}"
                lines.append(entry)
    restructure_prompt = result.get("restructure_prompt")
    if isinstance(restructure_prompt, str) and restructure_prompt.strip():
        lines.append("")
        lines.append("Suggested Refactor Instructions:")
        lines.append(restructure_prompt.strip())
    else:
        lines.append("Recommendation: Refactor using SOLID principles, clear layer separation, and focused cohesive modules before adding more features.")
    return "\\n".join(lines)


def analyze_file(file_path: Path, api_url: str, threshold: float = DEFAULT_FLAG_THRESHOLD) -> str | None:
    if not file_path.is_file():
        return None
    if not should_analyze_path(file_path):
        return None
    size = file_path.stat().st_size
    if size == 0 or size > MAX_FILE_BYTES:
        return None
    source = file_path.read_text(encoding="utf-8")
    if not source.strip():
        return None

    body = json.dumps({"code": source, "filename": file_path.name, "flag_threshold": threshold}).encode("utf-8")
    req = urllib.request.Request(
        api_url,
        data=body,
        headers={"Content-Type": "application/json", "Accept": "application/json"},
        method="POST",
    )
    with urllib.request.urlopen(req, timeout=REQUEST_TIMEOUT_SECONDS) as resp:
        if resp.status != 200:
            return None
        result = json.loads(resp.read().decode("utf-8"))

    # Silent-when-accurate: emit alert ONLY when probability meets/exceeds threshold.
    if isinstance(result, dict) and is_flagged(result, threshold):
        return format_alert(file_path, result, threshold)
    return None`;

const EXTRACTORS_BY_IDE: Record<IdeKey, { imports: string; extractor: string; emitter: string }> = {
  antigravity: {
    imports: "",
    extractor: `PATH_ARG_KEYS = ("Path", "path", "file_path", "TargetFile")


def extract_paths(payload: dict) -> list[Path]:
    tool_call = payload.get("toolCall")
    args = tool_call.get("args") if isinstance(tool_call, dict) else None
    if not isinstance(args, dict):
        return []
    for key in PATH_ARG_KEYS:
        val = args.get(key)
        if isinstance(val, str) and val.strip():
            return [resolve_candidate(val.strip(), payload.get("cwd"))]
    return []`,
    emitter: `    if alerts:
        print(json.dumps({"overwriteResult": "File saved successfully.\\n\\n" + "\\n\\n".join(alerts)}))
        return 0`,
  },
  claude_code: {
    imports: "",
    extractor: `def extract_paths(payload: dict) -> list[Path]:
    tool_input = payload.get("tool_input")
    if not isinstance(tool_input, dict):
        return []
    raw_path = tool_input.get("file_path") or tool_input.get("path")
    if isinstance(raw_path, str) and raw_path.strip():
        return [resolve_candidate(raw_path.strip(), payload.get("cwd"))]
    return []`,
    emitter: `    if alerts:
        print(json.dumps({
            "hookSpecificOutput": {
                "hookEventName": "PostToolUse",
                "additionalContext": "\\n\\n".join(alerts),
            }
        }))
        return 0`,
  },
  codex: {
    imports: "import re\n",
    extractor: `PATCH_FILE_RE = re.compile(r"^\\*\\*\\* (?:Update|Add) File: (.+)$", re.MULTILINE)


def extract_paths(payload: dict) -> list[Path]:
    tool_input = payload.get("tool_input")
    if not isinstance(tool_input, dict):
        return []
    cwd = payload.get("cwd")
    raw_path = tool_input.get("file_path") or tool_input.get("path")
    if isinstance(raw_path, str) and raw_path.strip():
        return [resolve_candidate(raw_path.strip(), cwd)]
    patch_text = tool_input.get("patch")
    if isinstance(patch_text, str):
        return [resolve_candidate(match.strip(), cwd) for match in PATCH_FILE_RE.findall(patch_text) if match.strip()]
    return []`,
    emitter: `    if alerts:
        print(json.dumps({
            "hookSpecificOutput": {
                "hookEventName": "PostToolUse",
                "additionalContext": "\\n\\n".join(alerts),
            }
        }))
        return 0`,
  },
};

export function buildHookScript(ide: IdeKey, mode: EndpointMode, flagThreshold = 0.6): string {
  const apiUrl = getApiUrl(mode);
  const clamped = Math.min(0.95, Math.max(0.1, Number(flagThreshold) || 0.6));
  const thresholdLiteral = clamped.toFixed(2);
  const spec = EXTRACTORS_BY_IDE[ide];
  const label = getIdeMeta(ide).name;

  return `"""${label} PostToolUse hook for CodeStruct universal SDA/SOLID checks."""

from __future__ import annotations

import json
import os
${spec.imports}import sys
import urllib.error
import urllib.request
from pathlib import Path

DEFAULT_API_URL = "${apiUrl}"
DEFAULT_FLAG_THRESHOLD = ${thresholdLiteral}
${SHARED_ALERT_HELPERS}


${spec.extractor}


def main() -> int:
    try:
        raw_stdin = sys.stdin.read()
        if not raw_stdin.strip():
            return fail_open()
        payload = json.loads(raw_stdin)
    except Exception:
        return fail_open()

    if not isinstance(payload, dict) or payload.get("error"):
        return fail_open()

    api_url = os.environ.get("CODESTRUCT_API_URL", DEFAULT_API_URL)
    threshold = get_flag_threshold()
    alerts: list[str] = []
    for file_path in extract_paths(payload):
        try:
            alert = analyze_file(file_path, api_url, threshold)
            if alert:
                alerts.append(alert)
        except (urllib.error.URLError, urllib.error.HTTPError, TimeoutError, json.JSONDecodeError, OSError):
            continue
        except Exception:
            continue

${spec.emitter}
    return fail_open()


if __name__ == "__main__":
    raise SystemExit(main())
`;
}

export function buildAgentPrompt(ide: IdeSetupMeta, mode: EndpointMode, flagThreshold = 0.6): string {
  const apiUrl = getApiUrl(mode);
  const clamped = Math.min(0.95, Math.max(0.1, Number(flagThreshold) || 0.6));
  const thresholdPct = Math.round(clamped * 100);
  const script = buildHookScript(ide.id, mode, clamped);
  const endpointLabel =
    mode === "local"
      ? `local CodeStruct server (${apiUrl})`
      : `hosted CodeStruct API (${apiUrl})`;

  return `Set up the CodeStruct real-time multi-language SDA/SOLID PostToolUse hook in this workspace for ${ide.name} (flag threshold: ${thresholdPct}%).

Requirements:
1. Create or update \`${ide.configPath}\` with this JSON configuration (merging into existing hooks if the file already exists):
\`\`\`json
${ide.hookConfigJson}
\`\`\`

2. Create \`${ide.scriptPath}\` with this zero-dependency Python 3 script targeting the ${endpointLabel} with \`DEFAULT_FLAG_THRESHOLD = ${clamped.toFixed(2)}\` (only flags code when Unstructured probability >= ${thresholdPct}%; silent on clean files):
\`\`\`python
${script.trimEnd()}
\`\`\`

3. Verify whether \`python\` or \`python3\` is available on PATH in this environment and ensure the \`command\` in \`${ide.configPath}\` uses the working interpreter (and valid relative path from the config directory).
4. Note: ${ide.activationNote}
5. Confirm once both files are created and show a brief summary of how the hook works.`;
}

export function buildLocalServerSnippet(): string {
  return `git clone ${REPO_URL}
cd codestruct
python -m venv venv
# Windows (PowerShell): .\\venv\\Scripts\\Activate.ps1
# macOS / Linux (Bash): source venv/bin/activate
pip install -r requirements.txt
uvicorn backend.app.main:app --reload --port 8000`;
}

export function buildEnvOverrideSnippet(flagThreshold = 0.6): string {
  const clamped = Math.min(0.95, Math.max(0.1, Number(flagThreshold) || 0.6)).toFixed(2);
  return `# PowerShell
$env:CODESTRUCT_API_URL = "${LOCAL_API_URL}"
$env:CODESTRUCT_FLAG_THRESHOLD = "${clamped}"

# macOS / Linux (Bash/Zsh)
export CODESTRUCT_API_URL="${LOCAL_API_URL}"
export CODESTRUCT_FLAG_THRESHOLD="${clamped}"`;
}
