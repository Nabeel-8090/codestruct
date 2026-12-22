"""Universal programming language detector for pasted source snippets."""

from __future__ import annotations

import ast
import re

from .js_ts_extractor import JSX_NODE_TYPES, PARSERS as JS_TS_PARSERS

_SIGNATURE_RULES: list[tuple[str, re.Pattern[str]]] = [
    (".php", re.compile(r"<\?php\b")),
    (".go", re.compile(r"^\s*package\s+[a-z_]\w*\b", re.MULTILINE)),
    (".rs", re.compile(r"\b(?:pub\s+)?fn\s+\w+\s*(?:<[^>]*>)?\s*\([^)]*\)\s*(?:->|\{)|\bimpl\s+(?:\w+\s+for\s+)?\w+")),
    (".cs", re.compile(r"^\s*using\s+System(?:\.\w+)*\s*;|namespace\s+[A-Z][\w.]*\s*[\{;]", re.MULTILINE)),
    (".java", re.compile(r"\bpublic\s+(?:class|interface|enum|record)\s+\w+|\bSystem\.out\.print")),
    (".cpp", re.compile(r"^\s*#include\s*<(?:iostream|vector|string|map|memory|algorithm|stdexcept|functional)>|\bstd::|\bnamespace\s+\w+\s*\{", re.MULTILINE)),
    (".c", re.compile(r"^\s*#include\s*<(?:stdio\.h|stdlib\.h|string\.h|stdint\.h|stdbool\.h|math\.h|stddef\.h)>", re.MULTILINE)),
    (".sh", re.compile(r"^#!.*\b(?:ba|z)?sh\b", re.MULTILINE)),
    (".py", re.compile(r"^#!.*\bpython", re.MULTILINE)),
    (".kt", re.compile(r"^\s*(?:fun\s+\w+\s*\(|data\s+class\s+\w+|sealed\s+class\s+\w+)", re.MULTILINE)),
    (".swift", re.compile(r"^\s*(?:func\s+\w+\s*\([^)]*\)\s*->|struct\s+\w+\s*:\s*\w+|import\s+Foundation)", re.MULTILINE)),
    (".sql", re.compile(r"^\s*(?:SELECT|INSERT\s+INTO|UPDATE\s+\w+\s+SET|DELETE\s+FROM|CREATE\s+TABLE)\b", re.IGNORECASE | re.MULTILINE)),
]

_RUBY_RE = re.compile(r"^\s*(?:def\s+\w+|class\s+[A-Z]\w*|module\s+[A-Z]\w*)\b[\s\S]*\bend\s*$", re.MULTILINE)
_GENERIC_CODE_HINT_RE = re.compile(
    r"\b(?:def|func|fn|function|class|struct|interface|trait|enum|module|return|if|for|while|switch|match|import|include|require|use|package)\b|[{};]"
)


def _walk_has_jsx(root) -> bool:
    stack = [root]
    while stack:
        n = stack.pop()
        if n.type in JSX_NODE_TYPES:
            return True
        stack.extend(n.children)
    return False


def detect_extension(source: str) -> str:
    """Detect source code language extension across Python, C/C++, Java, C#, Go, Rust, PHP, Ruby, JS/TS, and more."""
    if not isinstance(source, str) or not source.strip():
        raise ValueError("Source code must be a non-empty string.")

    # 1. High-confidence language markers
    for ext, pattern in _SIGNATURE_RULES:
        if pattern.search(source):
            return ext

    # 2. Valid Python (catches any clean/messy Python without shebang)
    if re.search(r"^\s*(?:def |async def |class |from \S+ import |import \w+)", source, re.MULTILINE):
        try:
            ast.parse(source)
            return ".py"
        except SyntaxError:
            pass

    # 3. Ruby check (before JS/TS because Ruby has no braces)
    if _RUBY_RE.search(source) and "function " not in source and "export " not in source:
        return ".rb"

    # 4. Exact JS / JSX / TS / TSX Tree-sitter parsing
    data = source.encode("utf8")
    js_root = JS_TS_PARSERS[".js"].parse(data).root_node
    if not js_root.has_error:
        return ".jsx" if _walk_has_jsx(js_root) else ".js"

    ts_root = JS_TS_PARSERS[".ts"].parse(data).root_node
    if not ts_root.has_error:
        return ".ts"

    tsx_root = JS_TS_PARSERS[".tsx"].parse(data).root_node
    if not tsx_root.has_error:
        return ".tsx" if _walk_has_jsx(tsx_root) else ".ts"

    # 5. Fallback C heuristic (functions/structs with pointers/types without JS/TS match)
    if re.search(r"\b(?:int|void|char|double|float|size_t|uint\d+_t)\s+\w+\s*\(", source):
        return ".c"

    # 6. Generic source code fallback so exotic languages still work
    if _GENERIC_CODE_HINT_RE.search(source):
        return ".code"

    raise ValueError(
        "Could not detect recognizable source code syntax. Please specify a filename (e.g. script.py, main.c, app.ts)."
    )
