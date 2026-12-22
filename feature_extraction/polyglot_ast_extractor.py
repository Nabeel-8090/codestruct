"""Unified Tree-sitter AST + Lizard extractor for C, C++, Java, C#, Go, Rust, PHP, Ruby, Kotlin, Bash, and partial Python."""

from __future__ import annotations

import re
from dataclasses import dataclass

import lizard
from tree_sitter import Language, Parser

from .constants import (
    FACTORY_NAME_RE,
    FLUENT_METHODS,
    IGNORED_MAGIC_NUMBERS,
    LANGUAGE_REGISTRY,
    LSP_THROW_RE,
    NOTIFY_UNSUB_NAMES,
    SUBSCRIBE_NAMES,
    UPPER_CONST_RE,
    avg_round,
    detect_concern_layers,
    duplicate_ratio,
    ordered_metrics,
)
from .generic_extractor import extract_generic_metrics

COMPOSITION_ROOT_RE = re.compile(r"^(?:main|bootstrap|configure|setup|wire|init_app|run_app)$", re.IGNORECASE)


@dataclass(frozen=True)
class LangProfile:
    function_nodes: frozenset[str]
    class_nodes: frozenset[str]
    interface_nodes: frozenset[str]
    nesting_nodes: frozenset[str]
    loop_nodes: frozenset[str]
    switch_nodes: frozenset[str]
    case_nodes: frozenset[str]
    import_nodes: frozenset[str]
    catch_nodes: frozenset[str]
    member_nodes: frozenset[str]
    new_nodes: frozenset[str]
    self_keywords: frozenset[str]
    stdlib_tokens: frozenset[str]
    builtin_types: frozenset[str]


_PROFILES: dict[str, LangProfile] = {
    "c": LangProfile(
        function_nodes=frozenset({"function_definition"}),
        class_nodes=frozenset({"struct_specifier"}),
        interface_nodes=frozenset(),
        nesting_nodes=frozenset({"if_statement", "for_statement", "while_statement", "do_statement", "switch_statement"}),
        loop_nodes=frozenset({"for_statement", "while_statement", "do_statement"}),
        switch_nodes=frozenset({"switch_statement"}),
        case_nodes=frozenset({"case_statement"}),
        import_nodes=frozenset({"preproc_include"}),
        catch_nodes=frozenset(),
        member_nodes=frozenset({"field_expression"}),
        new_nodes=frozenset(),
        self_keywords=frozenset(),
        stdlib_tokens=frozenset({
            "stdio.h", "stdlib.h", "string.h", "stdint.h", "stdbool.h", "math.h",
            "stddef.h", "errno.h", "ctype.h", "time.h", "limits.h", "assert.h",
            "inttypes.h", "float.h", "signal.h", "unistd.h",
        }),
        builtin_types=frozenset(),
    ),
    "cpp": LangProfile(
        function_nodes=frozenset({"function_definition", "lambda_expression"}),
        class_nodes=frozenset({"class_specifier", "struct_specifier"}),
        interface_nodes=frozenset(),
        nesting_nodes=frozenset({"if_statement", "for_statement", "for_range_loop", "while_statement", "do_statement", "switch_statement", "try_statement"}),
        loop_nodes=frozenset({"for_statement", "for_range_loop", "while_statement", "do_statement"}),
        switch_nodes=frozenset({"switch_statement"}),
        case_nodes=frozenset({"case_statement"}),
        import_nodes=frozenset({"preproc_include"}),
        catch_nodes=frozenset({"catch_clause"}),
        member_nodes=frozenset({"field_expression"}),
        new_nodes=frozenset({"new_expression"}),
        self_keywords=frozenset({"this"}),
        stdlib_tokens=frozenset({
            "iostream", "string", "vector", "map", "unordered_map", "set", "memory",
            "algorithm", "functional", "stdexcept", "sstream", "fstream", "cmath",
            "cstdint", "cstdlib", "cstring", "optional", "variant", "utility", "chrono",
            "thread", "mutex", "stdio.h", "stdlib.h", "string.h", "stdint.h", "stdbool.h",
        }),
        builtin_types=frozenset({"string", "vector", "map", "set", "runtime_error", "logic_error", "invalid_argument", "exception"}),
    ),
    "java": LangProfile(
        function_nodes=frozenset({"method_declaration", "constructor_declaration", "lambda_expression"}),
        class_nodes=frozenset({"class_declaration", "record_declaration"}),
        interface_nodes=frozenset({"interface_declaration"}),
        nesting_nodes=frozenset({"if_statement", "for_statement", "enhanced_for_statement", "while_statement", "do_statement", "switch_expression", "try_statement"}),
        loop_nodes=frozenset({"for_statement", "enhanced_for_statement", "while_statement", "do_statement"}),
        switch_nodes=frozenset({"switch_expression"}),
        case_nodes=frozenset({"switch_block_statement_group", "switch_rule"}),
        import_nodes=frozenset({"import_declaration"}),
        catch_nodes=frozenset({"catch_clause"}),
        member_nodes=frozenset({"field_access", "method_invocation"}),
        new_nodes=frozenset({"object_creation_expression"}),
        self_keywords=frozenset({"this"}),
        stdlib_tokens=frozenset({"java.", "javax."}),
        builtin_types=frozenset({
            "String", "StringBuilder", "StringBuffer", "ArrayList", "LinkedList",
            "HashMap", "LinkedHashMap", "HashSet", "TreeMap", "TreeSet", "List",
            "Map", "Set", "Optional", "Date", "BigDecimal", "IllegalArgumentException",
            "IllegalStateException", "RuntimeException", "Exception", "IOException",
            "UnsupportedOperationException", "Object", "Integer", "Double", "Long",
            "Boolean", "Collections", "Objects", "Instant", "UUID",
        }),
    ),
    "csharp": LangProfile(
        function_nodes=frozenset({"method_declaration", "constructor_declaration", "lambda_expression"}),
        class_nodes=frozenset({"class_declaration", "struct_declaration", "record_declaration"}),
        interface_nodes=frozenset({"interface_declaration"}),
        nesting_nodes=frozenset({"if_statement", "for_statement", "foreach_statement", "while_statement", "do_statement", "switch_statement", "try_statement"}),
        loop_nodes=frozenset({"for_statement", "foreach_statement", "while_statement", "do_statement"}),
        switch_nodes=frozenset({"switch_statement", "switch_expression"}),
        case_nodes=frozenset({"switch_section", "switch_expression_arm"}),
        import_nodes=frozenset({"using_directive"}),
        catch_nodes=frozenset({"catch_clause"}),
        member_nodes=frozenset({"member_access_expression"}),
        new_nodes=frozenset({"object_creation_expression"}),
        self_keywords=frozenset({"this"}),
        stdlib_tokens=frozenset({"System"}),
        builtin_types=frozenset({
            "List", "Dictionary", "HashSet", "StringBuilder", "DateTime",
            "Guid", "Exception", "ArgumentException", "ArgumentNullException",
            "InvalidOperationException", "NotImplementedException", "Task", "Object",
        }),
    ),
    "go": LangProfile(
        function_nodes=frozenset({"function_declaration", "method_declaration", "func_literal"}),
        class_nodes=frozenset({"struct_type"}),
        interface_nodes=frozenset({"interface_type"}),
        nesting_nodes=frozenset({"if_statement", "for_statement", "expression_switch_statement", "type_switch_statement", "select_statement"}),
        loop_nodes=frozenset({"for_statement"}),
        switch_nodes=frozenset({"expression_switch_statement", "type_switch_statement"}),
        case_nodes=frozenset({"expression_case", "type_case"}),
        import_nodes=frozenset({"import_spec"}),
        catch_nodes=frozenset(),
        member_nodes=frozenset({"selector_expression"}),
        new_nodes=frozenset(),
        self_keywords=frozenset(),
        stdlib_tokens=frozenset({
            "fmt", "errors", "strings", "strconv", "time", "context", "net/http",
            "encoding/json", "io", "os", "sync", "log", "math", "sort", "bytes",
            "database/sql", "regexp", "path/filepath",
        }),
        builtin_types=frozenset(),
    ),
    "rust": LangProfile(
        function_nodes=frozenset({"function_item", "closure_expression"}),
        class_nodes=frozenset({"struct_item"}),
        interface_nodes=frozenset({"trait_item"}),
        nesting_nodes=frozenset({"if_expression", "for_expression", "while_expression", "loop_expression", "match_expression"}),
        loop_nodes=frozenset({"for_expression", "while_expression", "loop_expression"}),
        switch_nodes=frozenset({"match_expression"}),
        case_nodes=frozenset({"match_arm"}),
        import_nodes=frozenset({"use_declaration"}),
        catch_nodes=frozenset(),
        member_nodes=frozenset({"field_expression"}),
        new_nodes=frozenset(),
        self_keywords=frozenset({"self"}),
        stdlib_tokens=frozenset({"std::", "core::", "alloc::"}),
        builtin_types=frozenset(),
    ),
    "php": LangProfile(
        function_nodes=frozenset({"function_definition", "method_declaration", "anonymous_function", "arrow_function"}),
        class_nodes=frozenset({"class_declaration"}),
        interface_nodes=frozenset({"interface_declaration"}),
        nesting_nodes=frozenset({"if_statement", "for_statement", "foreach_statement", "while_statement", "do_statement", "switch_statement", "try_statement"}),
        loop_nodes=frozenset({"for_statement", "foreach_statement", "while_statement", "do_statement"}),
        switch_nodes=frozenset({"switch_statement", "match_expression"}),
        case_nodes=frozenset({"case_statement", "match_conditional_expression"}),
        import_nodes=frozenset({"namespace_use_declaration"}),
        catch_nodes=frozenset({"catch_clause"}),
        member_nodes=frozenset({"member_access_expression"}),
        new_nodes=frozenset({"object_creation_expression"}),
        self_keywords=frozenset({"$this"}),
        stdlib_tokens=frozenset({"DateTime", "Exception", "InvalidArgumentException", "RuntimeException", "BadMethodCallException"}),
        builtin_types=frozenset({"DateTime", "DateTimeImmutable", "Exception", "InvalidArgumentException", "RuntimeException", "BadMethodCallException", "stdClass", "ArrayObject"}),
    ),
    "ruby": LangProfile(
        function_nodes=frozenset({"method", "singleton_method", "block", "do_block", "lambda"}),
        class_nodes=frozenset({"class"}),
        interface_nodes=frozenset({"module"}),
        nesting_nodes=frozenset({"if", "unless", "for", "while", "until", "case", "begin"}),
        loop_nodes=frozenset({"for", "while", "until"}),
        switch_nodes=frozenset({"case"}),
        case_nodes=frozenset({"when"}),
        import_nodes=frozenset(),
        catch_nodes=frozenset({"rescue"}),
        member_nodes=frozenset({"call"}),
        new_nodes=frozenset(),
        self_keywords=frozenset({"self"}),
        stdlib_tokens=frozenset({"json", "time", "date", "uri", "net/http", "logger", "fileutils", "set", "digest", "openssl", "securerandom"}),
        builtin_types=frozenset({"StandardError", "ArgumentError", "RuntimeError", "NotImplementedError", "Set", "Hash", "Array", "Time", "Date"}),
    ),
    "kotlin": LangProfile(
        function_nodes=frozenset({"function_declaration", "lambda_literal"}),
        class_nodes=frozenset({"class_declaration", "object_declaration"}),
        interface_nodes=frozenset(),
        nesting_nodes=frozenset({"if_expression", "for_statement", "while_statement", "do_while_statement", "when_expression", "try_expression"}),
        loop_nodes=frozenset({"for_statement", "while_statement", "do_while_statement"}),
        switch_nodes=frozenset({"when_expression"}),
        case_nodes=frozenset({"when_entry"}),
        import_nodes=frozenset({"import_header"}),
        catch_nodes=frozenset({"catch_block"}),
        member_nodes=frozenset({"navigation_expression"}),
        new_nodes=frozenset(),
        self_keywords=frozenset({"this"}),
        stdlib_tokens=frozenset({"kotlin.", "java.", "javax."}),
        builtin_types=frozenset(),
    ),
    "bash": LangProfile(
        function_nodes=frozenset({"function_definition"}),
        class_nodes=frozenset(),
        interface_nodes=frozenset(),
        nesting_nodes=frozenset({"if_statement", "for_statement", "while_statement", "case_statement"}),
        loop_nodes=frozenset({"for_statement", "while_statement"}),
        switch_nodes=frozenset({"case_statement"}),
        case_nodes=frozenset({"case_item"}),
        import_nodes=frozenset(),
        catch_nodes=frozenset(),
        member_nodes=frozenset(),
        new_nodes=frozenset(),
        self_keywords=frozenset(),
        stdlib_tokens=frozenset(),
        builtin_types=frozenset(),
    ),
    "python": LangProfile(
        function_nodes=frozenset({"function_definition", "lambda"}),
        class_nodes=frozenset({"class_definition"}),
        interface_nodes=frozenset(),
        nesting_nodes=frozenset({"if_statement", "for_statement", "while_statement", "try_statement", "with_statement", "match_statement"}),
        loop_nodes=frozenset({"for_statement", "while_statement"}),
        switch_nodes=frozenset({"match_statement"}),
        case_nodes=frozenset({"case_clause"}),
        import_nodes=frozenset({"import_statement", "import_from_statement"}),
        catch_nodes=frozenset({"except_clause"}),
        member_nodes=frozenset({"attribute"}),
        new_nodes=frozenset(),
        self_keywords=frozenset({"self"}),
        stdlib_tokens=frozenset(),
        builtin_types=frozenset(),
    ),
}

_PARSERS: dict[str, Parser] = {}


def _load_parser(family: str) -> Parser | None:
    if family in _PARSERS:
        return _PARSERS[family]
    loaders = {
        "c": ("tree_sitter_c", "language"),
        "cpp": ("tree_sitter_cpp", "language"),
        "java": ("tree_sitter_java", "language"),
        "csharp": ("tree_sitter_c_sharp", "language"),
        "go": ("tree_sitter_go", "language"),
        "rust": ("tree_sitter_rust", "language"),
        "php": ("tree_sitter_php", "language_php"),
        "ruby": ("tree_sitter_ruby", "language"),
        "kotlin": ("tree_sitter_kotlin", "language"),
        "bash": ("tree_sitter_bash", "language"),
        "python": ("tree_sitter_python", "language"),
    }
    entry = loaders.get(family)
    if entry is None:
        return None
    mod_name, fn_name = entry
    try:
        mod = __import__(mod_name)
        lang = Language(getattr(mod, fn_name)())
        parser = Parser(lang)
        _PARSERS[family] = parser
        return parser
    except Exception:
        return None


def _text(node) -> str:
    return node.text.decode("utf8", errors="ignore")


def _walk(node):
    stack = [node]
    while stack:
        n = stack.pop()
        yield n
        stack.extend(reversed(n.children))


def _is_stdlib_import(spec: str, profile: LangProfile) -> bool:
    clean = spec.strip().strip("'\"<>")
    if not clean or clean.startswith(("./", "../", ".")):
        return True
    if clean in profile.stdlib_tokens:
        return True
    return any(clean.startswith(tok) for tok in profile.stdlib_tokens if tok.endswith((".", "::")))


def _collect_imports(root, source: str, family: str, profile: LangProfile) -> tuple[int, list[str], int]:
    modules: list[str] = []
    if family == "ruby":
        for m in re.finditer(r"^\s*require(?:_relative)?\s+['\"]([^'\"]+)['\"]", source, re.MULTILINE):
            modules.append(m.group(1))
    else:
        for n in _walk(root):
            if n.type in profile.import_nodes:
                raw = _text(n)
                if family in ("c", "cpp"):
                    m = re.search(r'[<"]([^>"]+)[>"]', raw)
                    if m:
                        modules.append(m.group(1))
                elif family == "go":
                    modules.append(raw.strip().strip('"'))
                elif family == "java":
                    spec = raw.replace("import", "").replace("static", "").strip().rstrip(";").strip()
                    if spec:
                        modules.append(spec)
                elif family == "csharp":
                    spec = raw.replace("using", "").strip().rstrip(";").strip()
                    if spec:
                        modules.append(spec)
                elif family == "rust":
                    spec = re.sub(r"^(?:pub\s+)?use\s+", "", raw).rstrip(";").strip()
                    if spec:
                        modules.append(spec)
                elif family == "php":
                    spec = raw.replace("use", "").strip().rstrip(";").strip()
                    if spec:
                        modules.append(spec)
                else:
                    modules.append(raw.strip())
    ext_deps = {
        m for m in modules
        if m and not m.startswith(("./", "../", "crate::", "self::", "super::"))
        and not _is_stdlib_import(m, profile)
        and not (family in ("c", "cpp") and '"' in source and f'"{m}"' in source)
    }
    return len(modules), modules, len(ext_deps)


def _max_nesting(func_node, profile: LangProfile) -> int:
    best = 0
    stack = [(func_node, 0)]
    while stack:
        n, d = stack.pop()
        for c in n.children:
            if c.is_named and c.type in profile.function_nodes and c is not func_node:
                continue
            nd = d
            if c.type in profile.nesting_nodes:
                is_else_if = c.type in ("if_statement", "if_expression") and n.type in ("else_clause", "if_statement", "if_expression")
                if not is_else_if:
                    nd = d + 1
                    best = max(best, nd)
            stack.append((c, nd))
    return best


def _count_class_methods(cls, profile: LangProfile) -> int:
    return sum(
        1 for n in _walk(cls)
        if n is not cls and n.type in profile.function_nodes
        and not (n.type == "constructor_declaration")
        and not (n.type == "lambda_expression")
        and not (n.type == "closure_expression")
    )


def _count_lcom4_regex(class_text: str, method_bodies: list[tuple[str, str]], family: str) -> int:
    if not method_bodies:
        return 0
    names = {nm for nm, _ in method_bodies}
    parent = {nm: nm for nm in names}

    def find(x: str) -> str:
        while parent[x] != x:
            parent[x] = parent[parent[x]]
            x = parent[x]
        return x

    def union(a: str, b: str) -> None:
        parent[find(a)] = find(b)

    if family == "php":
        field_re = re.compile(r"\$this->(\w+)")
    elif family == "ruby":
        field_re = re.compile(r"@(\w+)")
    elif family == "go":
        field_re = re.compile(r"\b[a-z]\.(\w+)")
    elif family == "rust":
        field_re = re.compile(r"\bself\.(\w+)")
    else:
        field_re = re.compile(r"\bthis(?:\.|->)(\w+)")

    field_users: dict[str, list[str]] = {}
    for mname, body in method_bodies:
        for ref in field_re.findall(body):
            if ref in names and ref != mname:
                union(mname, ref)
            else:
                field_users.setdefault(ref, []).append(mname)
    for users in field_users.values():
        for u in users[1:]:
            union(users[0], u)
    return len({find(nm) for nm in names})


def _extract_method_bodies(cls, profile: LangProfile) -> list[tuple[str, str]]:
    items: list[tuple[str, str]] = []
    for n in _walk(cls):
        if n is cls or n.type not in profile.function_nodes:
            continue
        if n.type in ("constructor_declaration", "lambda_expression", "closure_expression"):
            continue
        nm_node = n.child_by_field_name("name") or n.child_by_field_name("declarator")
        nm = _text(nm_node).split("(")[0].strip() if nm_node is not None else ""
        if nm in ("__construct", "initialize", "constructor"):
            continue
        if nm:
            items.append((nm, _text(n)))
    return items


def _c_global_mutable_state(root) -> int:
    count = 0
    for ch in root.named_children:
        if ch.type == "declaration":
            raw = _text(ch).lstrip()
            if raw.startswith(("typedef ", "const ", "static const ", "extern ")):
                continue
            if "(" in raw and ")" in raw and "=" not in raw:
                continue  # function prototype
            count += 1
    return count


def _polyglot_global_state(root, source: str, family: str) -> int:
    if family == "c":
        return _c_global_mutable_state(root)
    if family == "cpp":
        return _c_global_mutable_state(root)
    if family == "go":
        cnt = 0
        for ch in root.named_children:
            if ch.type == "var_declaration":
                specs = sum(1 for c in _walk(ch) if c.type == "var_spec")
                cnt += max(1, specs)
        return cnt
    if family == "rust":
        return len(re.findall(r"^\s*(?:pub\s+)?static\s+mut\b", source, re.MULTILINE))
    if family == "java":
        return len(re.findall(r"\bstatic\s+(?!final\b)[A-Za-z0-9_<>,\s]+\s+\w+\s*=", source))
    if family == "csharp":
        return len(re.findall(r"\bstatic\s+(?!readonly\b|const\b)[A-Za-z0-9_<>,\s]+\s+\w+\s*=", source))
    if family == "ruby":
        return len(set(re.findall(r"\$\w+|@@\w+", source)))
    if family == "php":
        return len(re.findall(r"\bglobal\s+\$\w+", source))
    return 0


def _lod_violations(source: str, family: str) -> int:
    if family in ("c", "cpp"):
        chain_re = re.compile(r"\b\w+(?:->\w+|\.\w+){3,}")
    elif family == "php":
        chain_re = re.compile(r"\$\w+(?:->\w+){3,}")
    else:
        chain_re = re.compile(r"\b\w+(?:\.\w+){3,}")
    hits = 0
    for m in chain_re.finditer(source):
        parts = re.split(r"->|\.", m.group(0))
        if parts[0] in ("self", "this", "$this", "std", "System", "java", "javax", "Math", "fmt", "strings", "os", "io", "core"):
            non_fluent = [p for p in parts[2:] if p not in FLUENT_METHODS]
            if len(non_fluent) >= 3:
                hits += 1
        else:
            non_fluent = [p for p in parts[1:] if p not in FLUENT_METHODS]
            if len(non_fluent) >= 3:
                hits += 1
    return hits


def _ocp_count(root, source: str, family: str, profile: LangProfile) -> int:
    count = 0
    for n in _walk(root):
        if n.type in profile.switch_nodes:
            cases = sum(1 for sub in _walk(n) if sub.type in profile.case_nodes)
            if cases >= 3:
                count += cases
    if family == "java":
        count += len(re.findall(r"\binstanceof\b", source))
    elif family == "cpp":
        count += len(re.findall(r"\bdynamic_cast\s*<", source))
    elif family == "csharp":
        count += len(re.findall(r"\bis\s+[A-Z]\w*", source))
    elif family == "php":
        count += len(re.findall(r"\binstanceof\b", source))
    elif family == "ruby":
        count += len(re.findall(r"\.is_a\?\s*\(|\.kind_of\?\s*\(", source))
    elif family == "go":
        count += len(re.findall(r"\.\(type\)", source))
    # Count long if/else-if chains (>= 4 branches)
    for m in re.finditer(r"\belse\s+if\b|\belsif\b", source):
        pass
    chain_len = len(re.findall(r"\b(?:else\s+if|elsif)\b", source))
    if chain_len >= 3:
        count += chain_len + 1
    return count


def _lsp_count(source: str, family: str) -> int:
    hits = len(LSP_THROW_RE.findall(source))
    if family == "java":
        hits += len(re.findall(r"\binstanceof\s+[A-Z]\w+", source))
    elif family == "cpp":
        hits += len(re.findall(r"\bdynamic_cast\s*<", source))
    elif family == "php":
        hits += len(re.findall(r"\binstanceof\s+[A-Z]\w+", source))
    return hits


def _isp_max_members(root, source: str, family: str, profile: LangProfile) -> int:
    best = 0
    for n in _walk(root):
        if n.type in profile.interface_nodes:
            body = n.child_by_field_name("body") or n
            raw = _text(body)
            if family == "go":
                members = [ln.strip() for ln in raw.splitlines() if ln.strip() and "(" in ln and not ln.strip().startswith("//")]
                best = max(best, len(members))
            elif family == "rust":
                best = max(best, len(re.findall(r"\bfn\s+\w+", raw)))
            elif family in ("java", "csharp", "php"):
                best = max(best, len(re.findall(r"\b(?:public\s+|abstract\s+)?[\w<>\[\]?]+\s+\w+\s*\(|function\s+\w+\s*\(", raw)))
    if family == "cpp":
        for m in re.finditer(r"class\s+\w+\s*\{([^{}]*=\s*0;[^{}]*)\}", source, re.DOTALL):
            pure_virtuals = len(re.findall(r"=\s*0\s*;", m.group(1)))
            best = max(best, pure_virtuals)
    if family == "c":
        for m in re.finditer(r"struct\s+\w*\s*\{([^}]*)\}", source, re.DOTALL):
            fn_ptrs = len(re.findall(r"\(\s*\*\s*\w+\s*\)\s*\(", m.group(1)))
            best = max(best, fn_ptrs)
    return best


def _dip_count(root, source: str, family: str, profile: LangProfile) -> int:
    if family in ("c", "go", "rust", "ruby", "bash"):
        return 0
    count = 0
    for n in _walk(root):
        if n.type in profile.new_nodes:
            raw = _text(n)
            m = re.search(r"new\s+([A-Za-z_]\w*)", raw)
            if not m:
                continue
            cname = m.group(1)
            if cname in profile.builtin_types:
                continue
            # Factory & composition-root exceptions (e.g. create*, bootstrap, main)
            cur = n.parent
            in_exempt_fn = False
            while cur is not None:
                if cur.type in profile.function_nodes:
                    nm_node = cur.child_by_field_name("name") or cur.child_by_field_name("declarator")
                    if nm_node is not None:
                        fn_name = _text(nm_node)
                        if FACTORY_NAME_RE.search(fn_name) or COMPOSITION_ROOT_RE.search(fn_name):
                            in_exempt_fn = True
                    break
                cur = cur.parent
            if not in_exempt_fn:
                count += 1
    return count


def _count_exports(root, source: str, family: str) -> int:
    if family == "c":
        # Non-static top-level function definitions = public API
        cnt = 0
        for ch in root.named_children:
            if ch.type == "function_definition" and not _text(ch).lstrip().startswith("static "):
                cnt += 1
        return cnt
    if family == "go":
        return len(re.findall(r"^func\s+(?:\([^)]*\)\s*)?[A-Z]\w*", source, re.MULTILINE))
    if family == "rust":
        return len(re.findall(r"^\s*pub\s+(?:fn|struct|enum|trait|async\s+fn)\b", source, re.MULTILINE))
    if family in ("java", "csharp", "php"):
        return len(re.findall(r"\bpublic\s+(?:class|interface|enum|record|struct|function)\b", source))
    if family == "cpp":
        return len(re.findall(r"^\s*(?:class|struct)\s+[A-Z]\w*", source, re.MULTILINE))
    if family == "ruby":
        return len(re.findall(r"^\s*(?:class|module)\s+[A-Z]\w*", source, re.MULTILINE))
    return 0


def _di_and_patterns(
    root,
    source: str,
    family: str,
    profile: LangProfile,
    classes: list,
    iface_count: int,
    lcoms: list[int],
    max_cc: int,
    lsp_count: int,
    isp_max: int,
    dip_count: int,
    global_state: int,
    func_names: set[str],
) -> tuple[float, int]:
    contracts = iface_count
    di_injections = 0

    if family == "c":
        fn_ptrs = len(re.findall(r"\(\s*\*\s*\w+\s*\)\s*\(", source))
        contracts += fn_ptrs
        # Dependency injection via struct pointer passed into non-static functions
        di_injections = len(re.findall(r"const\s+struct\s+\w+\s*\*", source))
    elif family == "cpp":
        contracts += len(re.findall(r"=\s*0\s*;", source))
        di_injections += len(re.findall(r"std::(?:unique_ptr|shared_ptr)<\w+>|const\s+\w+&\s+\w+", source))
    elif family == "go":
        di_injections += len(re.findall(r"func\s+New\w+\([^)]+\)", source))
        di_injections += len(re.findall(r"\b\w+\s+\w+(?:Repository|Service|Store|Client|Sender|Gateway|Logger)\b", source))
    elif family == "rust":
        contracts += len(re.findall(r"\bimpl\s+\w+\s+for\s+\w+", source))
        di_injections += len(re.findall(r"\bBox<dyn\s+\w+>|\bArc<dyn\s+\w+>|&\s*dyn\s+\w+|:\s*impl\s+\w+", source))
    elif family in ("java", "csharp", "php"):
        contracts += len(re.findall(r"\bimplements\s+\w+|\b:\s*I[A-Z]\w+", source))
        di_injections += len(re.findall(r"\bprivate\s+(?:final\s+|readonly\s+)?[A-Z]\w*\s+\w+;", source))
        # Also detect package-private / public constructor DI parameters (e.g. StudentManager(FeeCalculator calc))
        for n in _walk(root):
            if n.type == "constructor_declaration" or (family == "php" and n.type == "method_declaration" and "__construct" in _text(n)[:60]):
                params_node = n.child_by_field_name("parameters")
                if params_node is not None:
                    param_text = _text(params_node)
                    for m in re.finditer(r"\b([A-Z][A-Za-z0-9_]*)\s+\$?\w+", param_text):
                        if m.group(1) not in profile.builtin_types:
                            di_injections += 1
    elif family == "ruby":
        di_injections += len(re.findall(r"def\s+initialize\([^)]+\)", source))

    total_units = max(1, len(classes) + len(func_names))
    di_ratio = round((contracts + di_injections) / total_units, 3)

    # Design pattern signals (language-fair)
    pat = 0
    # 1. Strategy / Polymorphism
    if lsp_count == 0 and isp_max <= 10:
        if (
            (family in ("java", "php") and re.search(r"\bimplements\s+\w+", source))
            or (family == "csharp" and re.search(r":\s*I[A-Z]\w+", source))
            or (family == "cpp" and re.search(r":\s*public\s+\w+", source) and "virtual" in source)
            or (family == "rust" and re.search(r"\bimpl\s+\w+\s+for\s+\w+", source))
            or (family == "go" and iface_count >= 1)
            or (family == "c" and re.search(r"\(\s*\*\s*\w+\s*\)\s*\(", source))
            or (family == "ruby" and "def call" in source and "initialize" in source)
        ):
            pat += 1

    # 2. Factory / Fluent Builder
    if any(FACTORY_NAME_RE.search(nm) for nm in func_names) or len(re.findall(r"\breturn\s+(?:\*?this|self)\s*;", source)) >= 2:
        pat += 1

    # 3. Observer / Pub-Sub
    if (func_names & SUBSCRIBE_NAMES) and (func_names & NOTIFY_UNSUB_NAMES):
        pat += 1

    # 4. DI Service / Modular C
    if family == "c":
        static_helpers = len(re.findall(r"^\s*static\s+[a-zA-Z_][\w\s\*]*\s+\w+\s*\(", source, re.MULTILINE))
        if static_helpers >= 1 and global_state == 0 and max_cc <= 9 and lsp_count == 0:
            pat += 1
    elif dip_count == 0 and di_injections >= 1 and (not lcoms or max(lcoms) <= 2) and lsp_count == 0:
        pat += 1

    return di_ratio, pat


def _antipatterns(root, source: str, family: str, profile: LangProfile) -> int:
    score = 0
    # Empty catch / rescue
    for n in _walk(root):
        if n.type in profile.catch_nodes:
            raw = _text(n)
            if re.search(r"\{\s*\}|catch\s*\([^)]*\)\s*\{\s*(?://[^\n]*)?\s*\}", raw):
                score += 1
            elif family == "ruby" and re.fullmatch(r"rescue[^\n]*\n\s*(?:nil|end)?", raw.strip()):
                score += 1
    # Rust .unwrap() spam
    if family == "rust" and len(re.findall(r"\.unwrap\s*\(", source)) >= 3:
        score += 1
    # C unsafe gets/strcpy/sprintf
    if family == "c" and len(re.findall(r"\b(?:gets|strcpy|sprintf|strcat)\s*\(", source)) >= 1:
        score += 1
    # Magic numbers outside #define / UPPER_CASE const
    magic = 0
    for ln in source.splitlines():
        st = ln.strip()
        if st.startswith(("#define", "const ", "static const ", "//", "/*", "*")) or re.match(r"^[A-Z][A-Z0-9_]+\s*=", st):
            continue
        for m in re.finditer(r"(?<![A-Za-z0-9_])(\d+(?:\.\d+)?)(?![A-Za-z0-9_])", st):
            try:
                if float(m.group(1)) not in IGNORED_MAGIC_NUMBERS:
                    magic += 1
            except ValueError:
                pass
    if magic >= 16:
        score += 2
    elif magic >= 8:
        score += 1
    # Direct side effects inside loops
    if re.search(r"\b(?:for|while|foreach)\b[^{]*\{[^}]*(?:http\.|fetch\(|requests\.|mysql_|PQexec|sqlite3_exec|sendMail|send_mail|fopen\()", source, re.DOTALL):
        score += 1
    return score


def extract_polyglot_ast_metrics(source: str, ext: str, virtual_name: str = "") -> dict[str, float | int]:
    meta = LANGUAGE_REGISTRY.get(ext.lower())
    family = meta["family"] if meta else "generic"
    profile = _PROFILES.get(family)
    parser = _load_parser(family)
    if profile is None or parser is None:
        return extract_generic_metrics(source, ext, virtual_name)

    liz_ext = meta["lizard_ext"] if meta else ext
    target_name = virtual_name if virtual_name.lower().endswith(liz_ext) else f"source{liz_ext}"
    li = lizard.analyze_file.analyze_source_code(target_name, source)
    funcs = li.function_list
    ccs = [f.cyclomatic_complexity for f in funcs]
    lens = [f.length for f in funcs]
    params = [f.parameter_count for f in funcs]
    func_names = {f.name.split("::")[-1].split(".")[-1] for f in funcs}

    root = parser.parse(source.encode("utf8")).root_node
    classes = [n for n in _walk(root) if n.is_named and n.type in profile.class_nodes]
    iface_count = sum(1 for n in _walk(root) if n.is_named and n.type in profile.interface_nodes)
    fnodes = [n for n in _walk(root) if n.is_named and n.type in profile.function_nodes]
    depths = [_max_nesting(f, profile) for f in fnodes] or [_max_nesting(root, profile)]

    if family == "go":
        # Go attaches methods to structs via receivers rather than nesting inside struct_type
        method_counts = [len(funcs)] if classes else []
        lcoms = [1] if classes and len(funcs) <= 6 else ([max(1, len(funcs) // 3)] if classes else [])
    elif family == "rust":
        impl_methods = sum(len(re.findall(r"\bfn\s+\w+", _text(n))) for n in _walk(root) if n.type == "impl_item")
        method_counts = [impl_methods] if classes and impl_methods else []
        lcoms = [1] if classes and impl_methods <= 6 else ([max(1, impl_methods // 3)] if classes and impl_methods else [])
    elif family == "c":
        method_counts = []
        lcoms = []
    else:
        method_counts = [_count_class_methods(c, profile) for c in classes]
        lcoms = [_count_lcom4_regex(_text(c), _extract_method_bodies(c, profile), family) for c in classes]

    imp_count, modules, ext_deps = _collect_imports(root, source, family, profile)
    loop_count = sum(1 for n in _walk(root) if n.type in profile.loop_nodes)
    max_cc = max(ccs, default=0)
    max_methods = max(method_counts, default=0)
    global_state = _polyglot_global_state(root, source, family)
    lsp_count = _lsp_count(source, family)
    isp_max = _isp_max_members(root, source, family, profile)
    dip_count = _dip_count(root, source, family, profile)

    # Instance state fields
    if family in ("java", "csharp", "cpp"):
        state_effects = sum(len(re.findall(r"\bprivate\s+(?!static\b|const\b)[A-Za-z0-9_<>,\s\[\]?]+\s+\w+\s*[;=]", _text(c))) for c in classes)
    elif family == "php":
        state_effects = len(set(re.findall(r"\$this->(\w+)", source)))
    elif family == "ruby":
        state_effects = len(set(re.findall(r"@(\w+)", source)))
    else:
        state_effects = 0

    di_ratio, pat_score = _di_and_patterns(
        root, source, family, profile, classes, iface_count, lcoms, max_cc,
        lsp_count, isp_max, dip_count, global_state, func_names,
    )

    return ordered_metrics({
        "loc": li.nloc,
        "function_count": len(funcs),
        "class_count": len(classes),
        "export_count": _count_exports(root, source, family),
        "avg_cyclomatic_complexity": avg_round(ccs),
        "max_cyclomatic_complexity": max_cc,
        "avg_function_length": avg_round(lens),
        "max_function_length": max(lens, default=0),
        "avg_nesting_depth": avg_round(depths),
        "max_nesting_depth": max(depths, default=0),
        "callback_nesting_depth": 0,
        "avg_params_per_function": avg_round(params),
        "import_count": imp_count,
        "external_dependency_count": ext_deps,
        "efferent_coupling": len(set(modules)),
        "law_of_demeter_violations": _lod_violations(source, family),
        "global_mutable_state_count": global_state,
        "avg_lcom": avg_round(lcoms),
        "max_lcom": max(lcoms, default=0),
        "duplicate_code_ratio": duplicate_ratio(source),
        "state_and_effect_count": state_effects,
        "max_methods_per_class": max_methods,
        "concern_layer_count": detect_concern_layers(source, max_cc, max_methods, loop_count),
        "ocp_switch_typecheck_count": _ocp_count(root, source, family, profile),
        "lsp_violation_count": lsp_count,
        "isp_max_interface_members": isp_max,
        "dip_concrete_instantiation_count": dip_count,
        "di_abstraction_ratio": di_ratio,
        "design_pattern_signal_count": pat_score,
        "antipattern_signal_count": _antipatterns(root, source, family, profile),
    })
