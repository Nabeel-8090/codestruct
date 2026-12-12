#!/usr/bin/env python3
"""
Extract code metrics from JS / TS / JSX / TSX files and save to features.xlsx / features.csv

Usage:
    python extract_features.py
    python extract_features.py -i code_samples -l labels.csv -o features.xlsx

Automatic behaviour
    * features.csv / features.xlsx / labels.csv are created if they do not exist.
    * If they exist, only NEW files from code_samples/ are analysed and appended.
    * New sample_ids are added to labels.csv with an empty label -> fill in 1 or 0 yourself.
    * The target column (is_structured, last column) is refreshed from labels.csv on every run.

Install:
    pip install lizard tree-sitter tree-sitter-javascript tree-sitter-typescript pandas openpyxl

Tools used
    * lizard      -> LOC, function list, cyclomatic complexity, function length, parameter count
    * tree-sitter -> classes, nesting depth, imports, external dependencies, LCOM
    * custom      -> duplicate code ratio (sliding window over normalised lines)
"""
import argparse
import re
from collections import Counter
from pathlib import Path

import lizard
import pandas as pd
import tree_sitter_javascript as ts_js
import tree_sitter_typescript as ts_ts
from tree_sitter import Language, Parser

ALLOWED_EXT = {".js", ".jsx", ".ts", ".tsx"}
TARGET = "is_structured"
FEATURES = [
    "loc", "function_count", "class_count",
    "avg_cyclomatic_complexity", "max_cyclomatic_complexity",
    "avg_function_length", "max_function_length",
    "avg_nesting_depth", "max_nesting_depth", "avg_params_per_function",
    "import_count", "external_dependency_count",
    "avg_lcom", "max_lcom", "duplicate_code_ratio",
]
FEATURE_COLUMNS = list(FEATURES)

# ----------------------------------------------------------------- parsers
_LANGS = {
    ".js": Language(ts_js.language()),   # JS grammar also parses JSX
    ".jsx": Language(ts_js.language()),
    ".ts": Language(ts_ts.language_typescript()),
    ".tsx": Language(ts_ts.language_tsx()),
}
_PARSERS = {ext: Parser(lang) for ext, lang in _LANGS.items()}

FUNCTION_TYPES = {
    "function_declaration", "function_expression", "function",
    "generator_function", "generator_function_declaration",
    "arrow_function", "method_definition",
}
CLASS_TYPES = {"class_declaration", "class", "abstract_class_declaration"}
NESTING_TYPES = {
    "if_statement", "for_statement", "for_in_statement", "while_statement",
    "do_statement", "switch_statement", "try_statement",
}
JSX_NODE_TYPES = {"jsx_element", "jsx_self_closing_element", "jsx_fragment"}


def text(node):
    return node.text.decode("utf8", errors="ignore")


def walk(node):
    """Iterative pre-order traversal (safe for very deep trees)."""
    stack = [node]
    while stack:
        n = stack.pop()
        yield n
        stack.extend(reversed(n.children))


# ----------------------------------------------------------------- nesting
def max_nesting(func_node):
    """Max depth of control structures inside a function (nested functions excluded)."""
    best = 0
    stack = [(func_node, 0)]
    while stack:
        n, d = stack.pop()
        for c in n.children:
            if c.is_named and c.type in FUNCTION_TYPES:
                continue  # nested function is measured on its own
            nd = d
            if c.type in NESTING_TYPES:
                # 'else if' should not add one more level
                if not (c.type == "if_statement" and n.type == "else_clause"):
                    nd = d + 1
                    best = max(best, nd)
            stack.append((c, nd))
    return best


# ----------------------------------------------------------------- imports
def collect_imports(root):
    """Return (import_count, set_of_module_specifiers)."""
    count, modules = 0, []
    for n in walk(root):
        spec = None
        if n.type == "import_statement":
            src = n.child_by_field_name("source")
            spec = text(src) if src else None
            count += 1
        elif n.type == "export_statement" and n.child_by_field_name("source"):
            spec = text(n.child_by_field_name("source"))  # export ... from '...'
        elif n.type == "call_expression":
            fn = n.child_by_field_name("function")
            args = n.child_by_field_name("arguments")
            if fn is not None and args is not None and args.named_child_count:
                first = args.named_children[0]
                if (text(fn) == "require" or fn.type == "import") and first.type == "string":
                    spec = text(first)
                    count += 1
        if spec:
            modules.append(spec.strip("'\"` "))
    return count, modules


def package_name(spec):
    parts = spec.split("/")
    if spec.startswith("@") and len(parts) > 1:
        return "/".join(parts[:2])
    return parts[0]


def external_deps(modules):
    pk = set()
    for m in modules:
        if not m or m.startswith((".", "/", "~", "#")):
            continue  # relative / absolute / alias -> internal
        pk.add(package_name(m))
    return len(pk)


# -------------------------------------------------------------------- LCOM
def _method_name(node):
    nm = node.child_by_field_name("name") or node.child_by_field_name("property")
    return text(nm) if nm else None


def class_lcom4(cls):
    """
    LCOM4 = number of connected components among methods.
    Two methods are connected if they use the same `this.field` or one calls the other via `this.method()`.
    0 = no methods/single cohesive unit is reported as 1 -> we return components-1 style? No:
    we return the raw LCOM4 count, with 0 for classes with no methods (nothing to measure).
    """
    body = cls.child_by_field_name("body")
    if body is None:
        return 0
    methods = {}
    for ch in body.named_children:
        if ch.type == "method_definition":
            name = _method_name(ch)
            if name and name != "constructor":
                methods[name] = ch
        elif ch.type in ("field_definition", "public_field_definition"):
            val = ch.child_by_field_name("value")
            if val is not None and val.type in ("arrow_function", "function_expression", "function"):
                name = _method_name(ch)
                if name:
                    methods[name] = val
    if not methods:
        return 0

    parent = {m: m for m in methods}

    def find(x):
        while parent[x] != x:
            parent[x] = parent[parent[x]]
            x = parent[x]
        return x

    def union(a, b):
        parent[find(a)] = find(b)

    field_users = {}
    for name, node in methods.items():
        for n in walk(node):
            if n.type == "member_expression":
                obj = n.child_by_field_name("object")
                prop = n.child_by_field_name("property")
                if obj is not None and obj.type == "this" and prop is not None:
                    p = text(prop)
                    if p in methods:
                        union(name, p)                 # method call link
                    else:
                        field_users.setdefault(p, []).append(name)
    for users in field_users.values():
        for u in users[1:]:
            union(users[0], u)
    return len({find(m) for m in methods})


# --------------------------------------------------------- duplicate ratio
_TRIVIAL = re.compile(r"^[\s{}()\[\];,]*$")


def duplicate_ratio(source, window=4):
    """
    Fraction of meaningful lines that belong to a block of `window` consecutive
    lines that appears at least twice in the file.
    """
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
        if not s or s.startswith("//") or _TRIVIAL.match(s):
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


# -------------------------------------------------------------- main logic
def _resolve_extension(filename_or_ext: str) -> str:
    raw = (filename_or_ext or "").strip()
    if not raw:
        raise ValueError("A filename or file extension (.js, .jsx, .ts, .tsx) is required.")
    if raw.startswith(".") and "/" not in raw and "\\" not in raw:
        ext = raw.lower()
    else:
        ext = Path(raw).suffix.lower()
    if ext not in ALLOWED_EXT:
        raise ValueError(f"Unsupported file extension '{ext or raw}'. Allowed: {sorted(ALLOWED_EXT)}")
    return ext


def _extract_metrics(source: str, ext: str, virtual_name: str) -> dict:
    # ---- lizard
    li = lizard.analyze_file.analyze_source_code(virtual_name, source)
    funcs = li.function_list
    ccs = [f.cyclomatic_complexity for f in funcs]
    lens = [f.length for f in funcs]
    params = [f.parameter_count for f in funcs]

    # ---- tree-sitter
    root = _PARSERS[ext].parse(source.encode("utf8")).root_node
    classes = [n for n in walk(root) if n.is_named and n.type in CLASS_TYPES]
    fnodes = [n for n in walk(root) if n.is_named and n.type in FUNCTION_TYPES]
    depths = [max_nesting(f) for f in fnodes]
    if not depths:  # no functions -> measure file level
        depths = [max_nesting(root)]
    lcoms = [class_lcom4(c) for c in classes]
    imp_count, modules = collect_imports(root)

    def avg(x):
        return round(sum(x) / len(x), 3) if x else 0

    metrics = {
        "loc": li.nloc,
        "function_count": len(funcs),
        "class_count": len(classes),
        "avg_cyclomatic_complexity": avg(ccs),
        "max_cyclomatic_complexity": max(ccs, default=0),
        "avg_function_length": avg(lens),
        "max_function_length": max(lens, default=0),
        "avg_nesting_depth": avg(depths),
        "max_nesting_depth": max(depths, default=0),
        "avg_params_per_function": avg(params),
        "import_count": imp_count,
        "external_dependency_count": external_deps(modules),
        "avg_lcom": avg(lcoms),
        "max_lcom": max(lcoms, default=0),
        "duplicate_code_ratio": duplicate_ratio(source),
    }
    return {col: metrics[col] for col in FEATURE_COLUMNS}


def detect_extension(source: str) -> str:
    """Detect whether source code is .js, .jsx, .ts, or .tsx using Tree-sitter grammars."""
    if not isinstance(source, str) or not source.strip():
        raise ValueError("Source code must be a non-empty string.")

    data = source.encode("utf8")
    js_root = _PARSERS[".js"].parse(data).root_node
    if not js_root.has_error:
        has_jsx = any(n.type in JSX_NODE_TYPES for n in walk(js_root))
        return ".jsx" if has_jsx else ".js"

    ts_root = _PARSERS[".ts"].parse(data).root_node
    if not ts_root.has_error:
        return ".ts"

    tsx_root = _PARSERS[".tsx"].parse(data).root_node
    if not tsx_root.has_error:
        has_jsx = any(n.type in JSX_NODE_TYPES for n in walk(tsx_root))
        return ".tsx" if has_jsx else ".ts"

    raise ValueError(
        "Could not detect valid JavaScript or TypeScript syntax. "
        "Only valid .js, .jsx, .ts, or .tsx code is supported."
    )


def extract_features_from_source(source: str, filename_or_ext: str) -> dict:
    """Extract the 15 ordered features directly from in-memory source code."""
    if not isinstance(source, str) or not source.strip():
        raise ValueError("Source code must be a non-empty string.")
    ext = _resolve_extension(filename_or_ext)
    return _extract_metrics(source, ext, virtual_name=f"source{ext}")


def analyze_file(path: Path):
    source = path.read_text(encoding="utf8", errors="ignore")
    ext = _resolve_extension(path.suffix)
    return _extract_metrics(source, ext, virtual_name=str(path))


def main():
    ap = argparse.ArgumentParser(description="Extract code features from JS/TS/JSX/TSX files")
    ap.add_argument("-i", "--input", default="code_samples", help="folder with code files")
    ap.add_argument("-o", "--output", default="features.csv", help="output name (both .csv and .xlsx are saved)")
    ap.add_argument("-l", "--labels", default="labels.csv", help="labels file (sample_id,is_structured)")
    ap.add_argument("--rebuild", action="store_true", help="ignore existing features and re-analyse every file")
    args = ap.parse_args()

    folder = Path(args.input)
    if not folder.is_dir():
        raise SystemExit(f"Folder not found: {folder.resolve()}")
    files = sorted(p for p in folder.iterdir() if p.is_file() and p.suffix.lower() in ALLOWED_EXT)

    features_csv = Path(args.output).with_suffix(".csv")
    features_xlsx = Path(args.output).with_suffix(".xlsx")
    labels_path = Path(args.labels)

    # ---- existing features (append mode)
    if features_csv.exists() and not args.rebuild:
        old = pd.read_csv(features_csv, dtype={"sample_id": str}).drop(columns=[TARGET], errors="ignore")
    else:
        old = pd.DataFrame(columns=["sample_id"] + FEATURES)
    done = set(old["sample_id"])

    # ---- analyse only new files
    rows = []
    for p in files:
        if p.stem in done:
            if p.stem in {r["sample_id"] for r in rows}:
                print(f"[WARN] {p.name}: sample_id '{p.stem}' already used by another file, skipped")
            continue
        try:
            rows.append({"sample_id": p.stem, **analyze_file(p)})
            print(f"[NEW]  {p.name}")
        except Exception as e:  # keep going if one file is broken
            print(f"[WARN] {p.name}: {e}")
    if not rows:
        print("No new files found." if len(old) else f"No .js/.jsx/.ts/.tsx files found in {folder}")
    df = pd.concat([old, pd.DataFrame(rows)], ignore_index=True) if rows else old
    if df.empty:
        return

    # ---- labels.csv: create or append new ids with empty label
    if labels_path.exists():
        labels = pd.read_csv(labels_path, dtype={"sample_id": str})
    else:
        labels = pd.DataFrame(columns=["sample_id", TARGET])
        print(f"[INFO] {labels_path} not found -> creating it")
    new_ids = [i for i in df["sample_id"] if i not in set(labels["sample_id"])]
    if new_ids:
        labels = pd.concat([labels, pd.DataFrame({"sample_id": new_ids, TARGET: pd.NA})], ignore_index=True)
        labels.to_csv(labels_path, index=False)
        print(f"[INFO] added {len(new_ids)} new id(s) to {labels_path} (fill in 1 = structured, 0 = unstructured)")

    # ---- target column (last), refreshed from labels.csv every run
    df = df.merge(labels[["sample_id", TARGET]].drop_duplicates("sample_id"), on="sample_id", how="left")
    unlabeled = df.loc[df[TARGET].isna(), "sample_id"].tolist()
    if unlabeled:
        print(f"[WARN] no label yet for: {unlabeled}")

    # ---- save
    df.to_csv(features_csv, index=False)
    try:
        df.to_excel(features_xlsx, index=False)
    except PermissionError:
        print(f"[WARN] could not write {features_xlsx} (is it open in Excel?). CSV was saved.")
    print(f"\nSaved {len(df)} rows ({len(rows)} new) -> {features_csv} and {features_xlsx}")


if __name__ == "__main__":
    main()