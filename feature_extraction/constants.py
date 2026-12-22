"""Shared constants, language registry, duplication scan, and cross-language concern detection."""

from __future__ import annotations

import re
from collections import Counter
from pathlib import Path

TARGET = "is_structured"

FEATURES = [
    "loc",
    "function_count",
    "class_count",
    "export_count",
    "avg_cyclomatic_complexity",
    "max_cyclomatic_complexity",
    "avg_function_length",
    "max_function_length",
    "avg_nesting_depth",
    "max_nesting_depth",
    "callback_nesting_depth",
    "avg_params_per_function",
    "import_count",
    "external_dependency_count",
    "efferent_coupling",
    "law_of_demeter_violations",
    "global_mutable_state_count",
    "avg_lcom",
    "max_lcom",
    "duplicate_code_ratio",
    "state_and_effect_count",
    "max_methods_per_class",
    "concern_layer_count",
    "ocp_switch_typecheck_count",
    "lsp_violation_count",
    "isp_max_interface_members",
    "dip_concrete_instantiation_count",
    "di_abstraction_ratio",
    "design_pattern_signal_count",
    "antipattern_signal_count",
]
FEATURE_COLUMNS = list(FEATURES)

# 45+ programming language extensions -> metadata & Lizard fallback extension
LANGUAGE_REGISTRY: dict[str, dict[str, str]] = {
    ".js": {"name": "JavaScript", "family": "js_ts", "lizard_ext": ".js"},
    ".mjs": {"name": "JavaScript", "family": "js_ts", "lizard_ext": ".js"},
    ".cjs": {"name": "JavaScript", "family": "js_ts", "lizard_ext": ".js"},
    ".jsx": {"name": "JSX", "family": "js_ts", "lizard_ext": ".jsx"},
    ".ts": {"name": "TypeScript", "family": "js_ts", "lizard_ext": ".ts"},
    ".mts": {"name": "TypeScript", "family": "js_ts", "lizard_ext": ".ts"},
    ".cts": {"name": "TypeScript", "family": "js_ts", "lizard_ext": ".ts"},
    ".tsx": {"name": "TSX", "family": "js_ts", "lizard_ext": ".tsx"},
    ".py": {"name": "Python", "family": "python", "lizard_ext": ".py"},
    ".pyw": {"name": "Python", "family": "python", "lizard_ext": ".py"},
    ".c": {"name": "C", "family": "c", "lizard_ext": ".c"},
    ".h": {"name": "C/C++ Header", "family": "c", "lizard_ext": ".h"},
    ".cpp": {"name": "C++", "family": "cpp", "lizard_ext": ".cpp"},
    ".cc": {"name": "C++", "family": "cpp", "lizard_ext": ".cpp"},
    ".cxx": {"name": "C++", "family": "cpp", "lizard_ext": ".cpp"},
    ".hpp": {"name": "C++ Header", "family": "cpp", "lizard_ext": ".hpp"},
    ".hh": {"name": "C++ Header", "family": "cpp", "lizard_ext": ".hpp"},
    ".hxx": {"name": "C++ Header", "family": "cpp", "lizard_ext": ".hpp"},
    ".java": {"name": "Java", "family": "java", "lizard_ext": ".java"},
    ".cs": {"name": "C#", "family": "csharp", "lizard_ext": ".cs"},
    ".go": {"name": "Go", "family": "go", "lizard_ext": ".go"},
    ".rs": {"name": "Rust", "family": "rust", "lizard_ext": ".rs"},
    ".php": {"name": "PHP", "family": "php", "lizard_ext": ".php"},
    ".rb": {"name": "Ruby", "family": "ruby", "lizard_ext": ".rb"},
    ".kt": {"name": "Kotlin", "family": "kotlin", "lizard_ext": ".kt"},
    ".kts": {"name": "Kotlin", "family": "kotlin", "lizard_ext": ".kts"},
    ".sh": {"name": "Shell", "family": "bash", "lizard_ext": ".sh"},
    ".bash": {"name": "Bash", "family": "bash", "lizard_ext": ".sh"},
    ".zsh": {"name": "Zsh", "family": "bash", "lizard_ext": ".sh"},
    ".swift": {"name": "Swift", "family": "generic", "lizard_ext": ".swift"},
    ".scala": {"name": "Scala", "family": "generic", "lizard_ext": ".scala"},
    ".dart": {"name": "Dart", "family": "generic", "lizard_ext": ".dart"},
    ".lua": {"name": "Lua", "family": "generic", "lizard_ext": ".lua"},
    ".pl": {"name": "Perl", "family": "generic", "lizard_ext": ".pl"},
    ".pm": {"name": "Perl", "family": "generic", "lizard_ext": ".pm"},
    ".r": {"name": "R", "family": "generic", "lizard_ext": ".r"},
    ".sql": {"name": "SQL", "family": "generic", "lizard_ext": ".sql"},
    ".zig": {"name": "Zig", "family": "generic", "lizard_ext": ".zig"},
    ".sol": {"name": "Solidity", "family": "generic", "lizard_ext": ".sol"},
    ".ex": {"name": "Elixir", "family": "generic", "lizard_ext": ".c"},
    ".exs": {"name": "Elixir", "family": "generic", "lizard_ext": ".c"},
    ".hs": {"name": "Haskell", "family": "generic", "lizard_ext": ".c"},
    ".ml": {"name": "OCaml", "family": "generic", "lizard_ext": ".ml"},
    ".fs": {"name": "F#", "family": "generic", "lizard_ext": ".fs"},
    ".fsx": {"name": "F#", "family": "generic", "lizard_ext": ".fsx"},
    ".m": {"name": "Objective-C", "family": "generic", "lizard_ext": ".m"},
    ".mm": {"name": "Objective-C++", "family": "generic", "lizard_ext": ".mm"},
    ".gd": {"name": "GDScript", "family": "generic", "lizard_ext": ".gd"},
    ".vue": {"name": "Vue", "family": "generic", "lizard_ext": ".vue"},
    ".svelte": {"name": "Svelte", "family": "generic", "lizard_ext": ".js"},
    ".groovy": {"name": "Groovy", "family": "generic", "lizard_ext": ".java"},
    ".clj": {"name": "Clojure", "family": "generic", "lizard_ext": ".c"},
    ".nim": {"name": "Nim", "family": "generic", "lizard_ext": ".py"},
    ".f90": {"name": "Fortran", "family": "generic", "lizard_ext": ".f90"},
    ".f95": {"name": "Fortran", "family": "generic", "lizard_ext": ".f95"},
    ".erl": {"name": "Erlang", "family": "generic", "lizard_ext": ".erl"},
}

ALLOWED_EXT: set[str] = set(LANGUAGE_REGISTRY.keys())

NON_CODE_EXTENSIONS: set[str] = {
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

NON_CODE_COMPOUND_SUFFIXES = (".min.js", ".min.css", ".d.ts")

FLUENT_METHODS = {
    "map", "filter", "reduce", "forEach", "find", "some", "every", "flatMap",
    "sort", "slice", "join", "split", "trim", "toLowerCase", "toUpperCase",
    "replace", "match", "then", "catch", "finally", "pipe", "toString",
    "toFixed", "push", "pop", "entries", "keys", "values", "padStart", "padEnd",
    "startsWith", "endsWith", "includes", "build",
    # Python / Java / Rust / Go / C# fluent helpers
    "append", "strip", "lstrip", "rstrip", "lower", "upper", "format",
    "get", "items", "unwrap", "expect", "clone", "collect", "iter", "into_iter",
    "ok", "err", "and_then", "or_else", "stream", "toList", "toArray",
    "Select", "Where", "OrderBy", "ToList", "ToArray", "String", "Builder",
}

LSP_THROW_RE = re.compile(
    r"not\s*implemented|unsupported|cannot|not\s+allowed|must\s+implement|invalid\s+operation"
    r"|UnsupportedOperationException|NotImplementedException|NotImplementedError"
    r"|unimplemented!\s*\(|todo!\s*\(|panic\s*\([^)]*not\s+implemented",
    re.IGNORECASE,
)

SQL_PATTERN_RE = re.compile(
    r"\b(?:SELECT\s+.+?\s+FROM|INSERT\s+INTO|UPDATE\s+\w+\s+SET|DELETE\s+FROM)\b",
    re.IGNORECASE | re.DOTALL,
)

FACTORY_NAME_RE = re.compile(r"^(?:create|make|build|new_?|init_?)|factory", re.IGNORECASE)
UPPER_CONST_RE = re.compile(r"^[A-Z][A-Z0-9_]*$")
PASCAL_CASE_RE = re.compile(r"^[A-Z][A-Za-z0-9]*$")

IGNORED_MAGIC_NUMBERS = {-1.0, 0.0, 1.0, 2.0, 10.0, 100.0, 1000.0}

SUBSCRIBE_NAMES = {
    "subscribe", "on", "addListener", "add_listener", "attach",
    "register", "registerListener", "register_listener", "Subscribe", "On",
}
NOTIFY_UNSUB_NAMES = {
    "notify", "emit", "publish", "dispatch", "unsubscribe", "off",
    "removeListener", "remove_listener", "detach", "Notify", "Emit", "Publish",
    "Unsubscribe",
}

_TRIVIAL_LINE_RE = re.compile(r"^[\s{}()\[\];,:]*$")

_UI_DOM_MARKERS = (
    "document.", "innerHTML", "querySelector", "getElementById", "createElement",
    "addEventListener", "render_template", "gtk_", "printf(\"<html", "QWidget",
    "SwingUtilities", "JFrame", "Console.WriteLine", "fmt.Println(\"<",
)
_HTTP_MARKERS = (
    "fetch(", "axios", "XMLHttpRequest", "WebSocket",
    "res.status(", "res.json(", "res.send(",
    "requests.", "httpx.", "urllib.", "flask.", "Flask(", "@app.route", "@router.",
    "http.Get", "http.Post", "http.HandleFunc", "http.ResponseWriter", "w.Write(",
    "HttpClient", "HttpServlet", "RestController", "@GetMapping", "@PostMapping",
    "curl_easy_", "socket(", "send(", "recv(", "reqwest::", "actix_web",
    "file_get_contents(\"http", "curl_exec", "Net::HTTP", "HTTParty",
    "JSONResponse", "HttpResponse", "IActionResult",
)
_HTTP_ROUTE_RE = re.compile(r"\b(?:app|router)\.(?:get|post|put|patch|delete)\s*\(")
_DB_MARKERS = (
    "prisma.", "mongoose.", "sequelize.", "knex(", ".collection(",
    "db.query", "pool.query", "sql.query", "sqlite3.", "psycopg", "sqlalchemy",
    "cursor.execute", "session.execute", "mysql_", "PQexec", "sqlite3_exec",
    "DriverManager.getConnection", "PreparedStatement", "JdbcTemplate",
    "SqlConnection", "DbContext", "sql.Open(", "sqlx::", "rusqlite",
    "PDO(", "mysqli_", "ActiveRecord", "localStorage.", "sessionStorage.",
    "indexedDB", "fs.readFile", "fs.writeFile", "readFileSync", "writeFileSync",
    "fopen(", "fprintf(", "fwrite(", "fread(", "os.WriteFile", "os.ReadFile",
    "std::fs::", "File.WriteAllText", "file_put_contents", "File.write(",
)
_AUTH_MARKERS = (
    "jsonwebtoken", "jwt.", "bcrypt", "argon2", "pyjwt", "hmac.new",
    "crypto.createHash", "crypto.createHmac", "verifyToken", "signToken",
    "hashPassword", "hash_password", "verify_token", "verify_password",
    "Bearer ", "req.headers.authorization", "Authorization", "SHA256", "EVP_Digest",
    "SecurityContext", "ClaimsPrincipal", "JwtSecurityToken", "password_hash",
    "password_verify", "BCrypt",
)
_MESSAGING_MARKERS = (
    "nodemailer", "sendMail", "sendEmail", "sendSms", "send_mail", "send_email",
    "send_sms", "smtplib", "twilio", "sendgrid", "webhook", "kafka", "amqp",
    "mail(", "SMTP", "MailMessage", "JavaMail", "lettre::", "ActionMailer",
    "SmtpClient", "smtp.SendMail",
)


def get_language_name(filename_or_ext: str) -> str:
    raw = (filename_or_ext or "").strip()
    if not raw:
        return "Unknown"
    ext = raw.lower() if (raw.startswith(".") and "/" not in raw and "\\" not in raw) else Path(raw).suffix.lower()
    entry = LANGUAGE_REGISTRY.get(ext)
    if entry:
        return entry["name"]
    if ext:
        return ext.lstrip(".").upper()
    return "Source Code"


def is_code_extension(filename_or_ext: str) -> bool:
    """Return False for known binary/media/data/doc/config extensions; True for code files."""
    raw = (filename_or_ext or "").strip().lower()
    if not raw:
        return False
    name = Path(raw).name
    if any(name.endswith(s) for s in NON_CODE_COMPOUND_SUFFIXES):
        return False
    ext = raw if (raw.startswith(".") and "/" not in raw and "\\" not in raw) else Path(name).suffix.lower()
    if not ext:
        return False
    if ext in NON_CODE_EXTENSIONS:
        return False
    return True


def duplicate_ratio(source: str, window: int = 4) -> float:
    """Fraction of meaningful lines belonging to a repeated `window`-line block across languages."""
    lines = []
    in_block = False
    for raw in source.splitlines():
        s = raw.strip()
        if in_block:
            if "*/" in s:
                in_block = False
            continue
        if s.startswith("/*"):
            if "*/" not in s:
                in_block = True
            continue
        if not s or s.startswith(("//", "#", "--")) or _TRIVIAL_LINE_RE.match(s):
            continue
        lines.append(re.sub(r"\s+", " ", s))
    n = len(lines)
    if n < window:
        return 0.0
    blocks = [tuple(lines[i:i + window]) for i in range(n - window + 1)]
    counts = Counter(blocks)
    dup = set()
    for i, b in enumerate(blocks):
        if counts[b] > 1:
            dup.update(range(i, i + window))
    return round(len(dup) / n, 4)


def detect_concern_layers(
    source: str,
    max_cc: int,
    max_methods: int,
    loop_count: int,
    *,
    has_ui_ast: bool = False,
) -> int:
    """Count distinct architectural layers present in the file (0-6) across all languages."""
    layers = 0
    if has_ui_ast or any(m in source for m in _UI_DOM_MARKERS):
        layers += 1
    if any(m in source for m in _HTTP_MARKERS) or _HTTP_ROUTE_RE.search(source):
        layers += 1
    if any(m in source for m in _DB_MARKERS) or SQL_PATTERN_RE.search(source):
        layers += 1
    if any(m in source for m in _AUTH_MARKERS):
        layers += 1
    if any(m in source for m in _MESSAGING_MARKERS):
        layers += 1
    if max_cc >= 12 or max_methods >= 5 or loop_count >= 3:
        layers += 1
    return layers


def empty_metrics_template() -> dict[str, float | int]:
    return {col: 0 for col in FEATURE_COLUMNS}


def ordered_metrics(metrics: dict[str, float | int]) -> dict[str, float | int]:
    return {col: metrics[col] for col in FEATURE_COLUMNS}


def avg_round(values: list[int | float]) -> float | int:
    return round(sum(values) / len(values), 3) if values else 0
