"""Tree-sitter + Lizard feature extractor for JavaScript, JSX, TypeScript, and TSX."""

from __future__ import annotations

import re

import lizard
import tree_sitter_javascript as ts_js
import tree_sitter_typescript as ts_ts
from tree_sitter import Language, Parser

from .constants import (
    FACTORY_NAME_RE,
    FLUENT_METHODS,
    IGNORED_MAGIC_NUMBERS,
    LSP_THROW_RE,
    NOTIFY_UNSUB_NAMES,
    PASCAL_CASE_RE,
    SUBSCRIBE_NAMES,
    UPPER_CONST_RE,
    avg_round,
    detect_concern_layers,
    duplicate_ratio,
    ordered_metrics,
)

_LANGS = {
    ".js": Language(ts_js.language()),
    ".jsx": Language(ts_js.language()),
    ".ts": Language(ts_ts.language_typescript()),
    ".tsx": Language(ts_ts.language_tsx()),
}
PARSERS = {ext: Parser(lang) for ext, lang in _LANGS.items()}

EXT_NORMALIZE = {
    ".js": ".js", ".mjs": ".js", ".cjs": ".js",
    ".jsx": ".jsx",
    ".ts": ".ts", ".mts": ".ts", ".cts": ".ts",
    ".tsx": ".tsx",
}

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
LOOP_TYPES = {"for_statement", "for_in_statement", "while_statement", "do_statement"}
JSX_NODE_TYPES = {"jsx_element", "jsx_self_closing_element", "jsx_fragment"}
NON_METHOD_FUNC_TYPES = {"arrow_function", "function_expression", "function"}

REACT_STATE_HOOKS = {"useState", "useReducer", "useRef", "useEffect", "useLayoutEffect", "useContext"}
REACT_UI_HOOKS = {"useState", "useEffect", "useRef", "useReducer"}

BUILTIN_NEW_CLASSES = {
    "Date", "Error", "TypeError", "RangeError", "SyntaxError", "ReferenceError",
    "URIError", "EvalError", "AggregateError", "Map", "Set", "WeakMap", "WeakSet",
    "Promise", "RegExp", "URL", "URLSearchParams", "Array", "Object", "Function",
    "Symbol", "Number", "String", "Boolean", "BigInt", "Proxy", "ArrayBuffer",
    "DataView", "Int8Array", "Uint8Array", "Uint8ClampedArray", "Int16Array",
    "Uint16Array", "Int32Array", "Uint32Array", "Float32Array", "Float64Array",
    "BigInt64Array", "BigUint64Array", "FormData", "Headers", "Request", "Response",
    "AbortController", "Event", "CustomEvent", "Blob", "File", "FileReader",
    "TextEncoder", "TextDecoder", "ResizeObserver", "IntersectionObserver",
    "MutationObserver", "Audio", "Image", "Worker", "EventTarget",
}

BUILTIN_INSTANCEOF_TYPES = {
    "Error", "TypeError", "Date", "Array", "RegExp", "Map", "Set", "Promise",
    "HTMLElement", "Event",
}

GLOBAL_OBJ_NAMES = {"window", "global", "globalThis"}
SIDE_EFFECT_CALL_RE = re.compile(r"\b(?:fetch|localStorage|sessionStorage|document\.write)\b")
LOG_CALL_RE = re.compile(r"^(?:console\.(?:log|warn|error|info|debug)|logger\.(?:log|warn|error|info|debug))")


def _text(node) -> str:
    return node.text.decode("utf8", errors="ignore")


def _walk(node):
    stack = [node]
    while stack:
        n = stack.pop()
        yield n
        stack.extend(reversed(n.children))


def _strip_quotes(raw: str) -> str:
    return raw.strip().strip("'\"`")


def _max_nesting(func_node) -> int:
    best = 0
    stack = [(func_node, 0)]
    while stack:
        n, d = stack.pop()
        for c in n.children:
            if c.is_named and c.type in FUNCTION_TYPES:
                continue
            nd = d
            if c.type in NESTING_TYPES and not (c.type == "if_statement" and n.type == "else_clause"):
                nd = d + 1
                best = max(best, nd)
            stack.append((c, nd))
    return best


def _is_inside_jsx_attribute(node) -> bool:
    cur = node.parent
    while cur is not None:
        if cur.type == "jsx_attribute":
            return True
        if cur.type in ("statement_block", "program", "method_definition", "function_declaration"):
            return False
        cur = cur.parent
    return False


def _callback_nesting_depth(root) -> int:
    best = 0
    stack = [(root, 0)]
    while stack:
        n, depth = stack.pop()
        next_depth = depth
        if n.type in NON_METHOD_FUNC_TYPES and n.parent is not None and n.parent.type == "arguments":
            if n.parent.parent is not None and n.parent.parent.type == "call_expression":
                if not _is_inside_jsx_attribute(n):
                    next_depth = depth + 1
                    best = max(best, next_depth)
        for c in n.children:
            stack.append((c, next_depth))
    return best


def _collect_imports(root):
    count, modules = 0, []
    for n in _walk(root):
        spec = None
        if n.type == "import_statement":
            src = n.child_by_field_name("source")
            spec = _text(src) if src else None
            count += 1
        elif n.type == "export_statement" and n.child_by_field_name("source"):
            spec = _text(n.child_by_field_name("source"))
        elif n.type == "call_expression":
            fn = n.child_by_field_name("function")
            args = n.child_by_field_name("arguments")
            if fn is not None and args is not None and args.named_child_count:
                first = args.named_children[0]
                if (_text(fn) == "require" or fn.type == "import") and first.type == "string":
                    spec = _text(first)
                    count += 1
        if spec:
            modules.append(spec.strip("'\"` "))
    return count, modules


def _count_exports(root) -> int:
    count = 0
    for n in _walk(root):
        if n.type == "export_statement":
            clause = next((c for c in n.named_children if c.type == "export_clause"), None)
            if clause is not None:
                specs = [c for c in clause.named_children if c.type == "export_specifier"]
                count += max(1, len(specs))
            else:
                count += 1
        elif n.type == "assignment_expression":
            left = n.child_by_field_name("left")
            if left is not None and left.type == "member_expression":
                obj = left.child_by_field_name("object")
                prop = left.child_by_field_name("property")
                if obj is not None and prop is not None:
                    if (_text(obj) == "module" and _text(prop) == "exports") or _text(obj) == "exports":
                        count += 1
    return count


def _external_deps(modules: list[str]) -> int:
    pkgs = set()
    for m in modules:
        if not m or m.startswith((".", "/", "~", "#")):
            continue
        parts = m.split("/")
        pkgs.add("/".join(parts[:2]) if m.startswith("@") and len(parts) > 1 else parts[0])
    return len(pkgs)


def _unwrap_member_chain(expr_node):
    hops = []
    cur = expr_node
    while True:
        if cur.type == "member_expression":
            prop = cur.child_by_field_name("property")
            if prop is not None:
                hops.append(_text(prop))
            obj = cur.child_by_field_name("object")
            if obj is None:
                break
            cur = obj
        elif cur.type == "call_expression":
            fn = cur.child_by_field_name("function")
            if fn is not None and fn.type == "member_expression":
                cur = fn
            else:
                break
        elif cur.type == "subscript_expression":
            obj = cur.child_by_field_name("object")
            if obj is None:
                break
            cur = obj
        else:
            break
    hops.reverse()
    return cur, hops


def _law_of_demeter_violations(root) -> int:
    violations = 0
    ignore_roots = {
        "console", "Math", "Object", "JSON", "Promise", "Array",
        "Number", "String", "window", "document", "process", "globalThis", "React",
    }
    for n in _walk(root):
        if n.type != "member_expression":
            continue
        parent = n.parent
        if parent is not None:
            if parent.type == "member_expression" and parent.child_by_field_name("object") == n:
                continue
            if parent.type == "call_expression" and parent.child_by_field_name("function") == n:
                gp = parent.parent
                if gp is not None and gp.type == "member_expression" and gp.child_by_field_name("object") == parent:
                    continue
        base, hops = _unwrap_member_chain(n)
        non_fluent = [h for h in hops if h not in FLUENT_METHODS]
        if base.type == "this":
            if len(non_fluent) >= 3:
                violations += 1
        elif base.type == "identifier" and _text(base) in ignore_roots:
            if len(non_fluent) >= 4:
                violations += 1
        elif len(non_fluent) >= 3:
            violations += 1
    return violations


def _global_mutable_state_count(root) -> int:
    count = 0
    for child in root.named_children:
        target = child.child_by_field_name("declaration") if child.type == "export_statement" else child
        if target is None:
            continue
        if target.type == "variable_declaration":
            count += sum(1 for c in target.named_children if c.type == "variable_declarator")
        elif target.type == "lexical_declaration" and target.children and _text(target.children[0]) == "let":
            count += sum(1 for c in target.named_children if c.type == "variable_declarator")
    for n in _walk(root):
        if n.type == "assignment_expression":
            left = n.child_by_field_name("left")
            if left is not None and left.type == "member_expression":
                obj = left.child_by_field_name("object")
                if obj is not None and _text(obj) in GLOBAL_OBJ_NAMES:
                    count += 1
    return count


def _method_name(node) -> str | None:
    nm = node.child_by_field_name("name") or node.child_by_field_name("property")
    return _text(nm) if nm else None


def _class_methods(cls) -> dict:
    body = cls.child_by_field_name("body")
    if body is None:
        return {}
    methods = {}
    for ch in body.named_children:
        if ch.type == "method_definition":
            name = _method_name(ch)
            if name and name != "constructor":
                methods[name] = ch
        elif ch.type in ("field_definition", "public_field_definition"):
            val = ch.child_by_field_name("value")
            if val is not None and val.type in NON_METHOD_FUNC_TYPES:
                name = _method_name(ch)
                if name:
                    methods[name] = val
    return methods


def _class_state_field_count(cls) -> int:
    body = cls.child_by_field_name("body")
    if body is None:
        return 0
    fields = set()
    for ch in body.named_children:
        if ch.type in ("field_definition", "public_field_definition"):
            val = ch.child_by_field_name("value")
            if val is None or val.type not in NON_METHOD_FUNC_TYPES:
                name = _method_name(ch)
                if name:
                    fields.add(name)
        elif ch.type == "method_definition" and _method_name(ch) == "constructor":
            cbody = ch.child_by_field_name("body")
            if cbody is not None:
                for n in _walk(cbody):
                    if n.type == "assignment_expression":
                        left = n.child_by_field_name("left")
                        if left is not None and left.type == "member_expression":
                            obj = left.child_by_field_name("object")
                            prop = left.child_by_field_name("property")
                            if obj is not None and obj.type == "this" and prop is not None:
                                fields.add(_text(prop))
    return len(fields)


def _class_lcom4(cls) -> int:
    methods = _class_methods(cls)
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

    field_users: dict[str, list[str]] = {}
    for name, node in methods.items():
        for n in _walk(node):
            if n.type == "member_expression":
                obj = n.child_by_field_name("object")
                prop = n.child_by_field_name("property")
                if obj is not None and obj.type == "this" and prop is not None:
                    p = _text(prop)
                    if p in methods:
                        union(name, p)
                    else:
                        field_users.setdefault(p, []).append(name)
    for users in field_users.values():
        for u in users[1:]:
            union(users[0], u)
    return len({find(m) for m in methods})


def _call_callee_name(call_node) -> str | None:
    fn = call_node.child_by_field_name("function")
    if fn is None:
        return None
    if fn.type == "identifier":
        return _text(fn)
    if fn.type == "member_expression":
        obj = fn.child_by_field_name("object")
        prop = fn.child_by_field_name("property")
        if obj is not None and _text(obj) == "React" and prop is not None:
            return _text(prop)
    return None


def _is_instanceof(node) -> bool:
    if node.type != "binary_expression":
        return False
    op = node.child_by_field_name("operator")
    if op is not None and _text(op) == "instanceof":
        return True
    return any(not c.is_named and _text(c) == "instanceof" for c in node.children)


def _ocp_count(root) -> int:
    count = 0
    for n in _walk(root):
        if n.type == "switch_statement":
            body = n.child_by_field_name("body")
            if body is not None:
                cases = sum(1 for c in body.named_children if c.type == "switch_case")
                if cases >= 3:
                    count += cases
        elif _is_instanceof(n):
            count += 1
        elif n.type == "binary_expression":
            left = n.child_by_field_name("left")
            right = n.child_by_field_name("right")
            if left is not None and right is not None:
                l_to = left.type == "unary_expression" and _text(left).startswith("typeof")
                r_to = right.type == "unary_expression" and _text(right).startswith("typeof")
                if (l_to and right.type == "string") or (r_to and left.type == "string"):
                    count += 1
        elif n.type == "if_statement" and not (n.parent is not None and n.parent.type == "else_clause"):
            branches, cur = 1, n
            while True:
                alt = cur.child_by_field_name("alternative")
                if alt is None or alt.type != "else_clause":
                    break
                branches += 1
                nested_if = next((c for c in alt.named_children if c.type == "if_statement"), None)
                if nested_if is None:
                    break
                cur = nested_if
            if branches >= 4:
                count += branches
    return count


def _class_has_heritage(cls) -> bool:
    for ch in cls.named_children:
        if ch.type == "class_heritage":
            if any(c.type in ("extends_clause", "implements_clause") for c in ch.named_children):
                return True
            if "extends" in _text(ch) or "implements" in _text(ch):
                return True
    return False


def _lsp_count(root, classes) -> int:
    count = 0
    for cls in classes:
        has_heritage = _class_has_heritage(cls)
        body = cls.child_by_field_name("body")
        if body is None:
            continue
        for ch in body.named_children:
            if ch.type != "method_definition" or _method_name(ch) == "constructor":
                continue
            mbody = ch.child_by_field_name("body")
            if mbody is None:
                continue
            stmts = mbody.named_children
            if len(stmts) == 1 and stmts[0].type == "throw_statement" and LSP_THROW_RE.search(_text(stmts[0])):
                count += 1
            elif has_heritage and len(stmts) == 0:
                count += 1
    for n in _walk(root):
        if _is_instanceof(n):
            right = n.child_by_field_name("right")
            rhs = _text(right).split(".")[0].strip() if right is not None else ""
            if rhs and rhs not in BUILTIN_INSTANCEOF_TYPES:
                cur = n.parent
                while cur is not None:
                    if cur.type in FUNCTION_TYPES:
                        count += 1
                        break
                    cur = cur.parent
    return count


def _isp_max_members(root) -> int:
    best = 0
    for n in _walk(root):
        if n.type == "interface_declaration":
            body = n.child_by_field_name("body")
            if body is not None:
                cnt = sum(
                    1 for c in body.named_children
                    if c.type in ("method_signature", "property_signature", "call_signature", "construct_signature", "index_signature")
                )
                best = max(best, cnt)
        elif n.type == "type_alias_declaration":
            val = n.child_by_field_name("value")
            if val is not None and val.type == "object_type":
                best = max(best, sum(1 for c in val.named_children if c.type != "comment"))
        elif n.type == "abstract_class_declaration":
            body = n.child_by_field_name("body")
            if body is not None:
                cnt = 0
                for c in body.named_children:
                    if c.type == "abstract_method_signature":
                        cnt += 1
                    elif c.type == "method_definition" and _method_name(c) != "constructor":
                        cnt += 1
                    elif c.type in ("field_definition", "public_field_definition") and not _text(c).lstrip().startswith("private "):
                        cnt += 1
                best = max(best, cnt)
    return best


def _enclosing_func_name(node) -> str:
    cur = node.parent
    while cur is not None:
        if cur.type in ("function_declaration", "method_definition", "generator_function_declaration"):
            nm = cur.child_by_field_name("name")
            if nm is not None:
                return _text(nm)
        elif cur.type in NON_METHOD_FUNC_TYPES:
            p = cur.parent
            if p is not None and p.type == "variable_declarator":
                nm = p.child_by_field_name("name")
                if nm is not None:
                    return _text(nm)
            if p is not None and p.type in ("pair", "field_definition", "public_field_definition"):
                nm = p.child_by_field_name("key") or p.child_by_field_name("name")
                if nm is not None:
                    return _text(nm)
        cur = cur.parent
    return ""


def _new_ctor_name(new_node) -> str:
    ctor = new_node.child_by_field_name("constructor")
    if ctor is None:
        return ""
    if ctor.type == "member_expression":
        prop = ctor.child_by_field_name("property")
        if prop is not None:
            return _text(prop)
    return _text(ctor).split("<")[0].strip()


def _dip_count(root) -> int:
    count = 0
    for n in _walk(root):
        if n.type == "new_expression":
            ctor_name = _new_ctor_name(n)
            if not ctor_name or ctor_name in BUILTIN_NEW_CLASSES:
                continue
            fn_name = _enclosing_func_name(n)
            if fn_name and FACTORY_NAME_RE.search(fn_name):
                continue
            count += 1
    return count


def _ctor_injected_count(cls) -> int:
    body = cls.child_by_field_name("body")
    if body is None:
        return 0
    injected = set()
    for ch in body.named_children:
        if ch.type == "method_definition" and _method_name(ch) == "constructor":
            params_node = ch.child_by_field_name("parameters")
            param_names = set()
            if params_node is not None:
                for p in params_node.named_children:
                    has_mod = any(c.type == "accessibility_modifier" or _text(c) == "readonly" for c in p.children)
                    pat = p.child_by_field_name("pattern") or p.child_by_field_name("name")
                    pname = None
                    if pat is not None and pat.type == "identifier":
                        pname = _text(pat)
                    elif p.type == "identifier":
                        pname = _text(p)
                    elif p.type == "assignment_pattern":
                        left = p.child_by_field_name("left")
                        if left is not None and left.type == "identifier":
                            pname = _text(left)
                    if pname:
                        param_names.add(pname)
                        if has_mod:
                            injected.add(pname)
            mbody = ch.child_by_field_name("body")
            if mbody is not None and param_names:
                for n in _walk(mbody):
                    if n.type == "assignment_expression":
                        left = n.child_by_field_name("left")
                        right = n.child_by_field_name("right")
                        if left is not None and right is not None and left.type == "member_expression":
                            obj = left.child_by_field_name("object")
                            if obj is not None and obj.type == "this" and right.type == "identifier" and _text(right) in param_names:
                                injected.add(_text(right))
    return len(injected)


def _single_func_di(fn_node) -> int:
    params_node = fn_node.child_by_field_name("parameters")
    body = fn_node.child_by_field_name("body")
    if params_node is None or body is None:
        return 0
    param_names = set()
    destructured = 0
    for p in params_node.named_children:
        pat = p.child_by_field_name("pattern") or p
        if pat.type == "object_pattern":
            props = [c for c in pat.named_children if c.type != "comment"]
            if 1 <= len(props) <= 5:
                destructured += 1
        elif pat.type == "identifier":
            param_names.add(_text(pat))
        elif p.type == "assignment_pattern":
            left = p.child_by_field_name("left")
            if left is not None and left.type == "identifier":
                param_names.add(_text(left))
    invoked = set()
    if param_names:
        for n in _walk(body):
            if n.type == "call_expression":
                callee = n.child_by_field_name("function")
                if callee is None:
                    continue
                if callee.type == "identifier" and _text(callee) in param_names:
                    invoked.add(_text(callee))
                elif callee.type == "member_expression":
                    obj = callee.child_by_field_name("object")
                    if obj is not None and obj.type == "identifier" and _text(obj) in param_names:
                        invoked.add(_text(obj))
    return len(invoked) + destructured


def _di_abstraction_ratio(root, classes, fn_count: int) -> float:
    contract_types = {"interface_declaration", "abstract_class_declaration", "type_alias_declaration", "enum_declaration", "implements_clause"}
    contracts = sum(1 for n in _walk(root) if n.type in contract_types)
    di_injections = sum(_ctor_injected_count(c) for c in classes)
    for child in root.named_children:
        inner = child.child_by_field_name("declaration") if child.type == "export_statement" else child
        if inner is None:
            continue
        if inner.type in ("function_declaration", "generator_function_declaration"):
            di_injections += _single_func_di(inner)
        elif inner.type == "lexical_declaration":
            for decl in inner.named_children:
                if decl.type == "variable_declarator":
                    val = decl.child_by_field_name("value")
                    if val is not None and val.type in NON_METHOD_FUNC_TYPES:
                        di_injections += _single_func_di(val)
    return round((contracts + di_injections) / max(1, len(classes) + fn_count), 3)


def _design_pattern_signals(root, classes, dip_count: int, state_effects: int, max_fn_len: int, lsp_count: int, max_iface: int) -> int:
    abstract_names = {_text(n.child_by_field_name("name")) for n in _walk(root) if n.type == "abstract_class_declaration" and n.child_by_field_name("name") is not None}
    score = 0

    # Strategy / polymorphism
    has_strategy = False
    if lsp_count == 0 and max_iface <= 10:
        for cls in classes:
            for ch in cls.named_children:
                if ch.type == "class_heritage":
                    if any(c.type == "implements_clause" for c in ch.named_children):
                        has_strategy = True
                        break
                    raw = _text(ch)
                    if "extends" in raw and any(re.search(rf"\b{re.escape(nm)}\b", raw) for nm in abstract_names):
                        has_strategy = True
                        break
    if not has_strategy:
        candidate_maps = set()
        for n in _walk(root):
            if n.type == "variable_declarator":
                nm, val = n.child_by_field_name("name"), n.child_by_field_name("value")
                if nm is None or val is None:
                    continue
                if val.type == "object":
                    fn_entries = sum(
                        1 for pair in val.named_children
                        if pair.type == "method_definition" or (
                            pair.type == "pair" and pair.child_by_field_name("value") is not None
                            and pair.child_by_field_name("value").type in ("arrow_function", "function_expression", "function", "identifier")
                        )
                    )
                    if fn_entries >= 2:
                        candidate_maps.add(_text(nm))
                elif val.type == "new_expression" and _new_ctor_name(val) == "Map":
                    args = val.child_by_field_name("arguments")
                    if args is not None and args.named_child_count >= 1 and args.named_children[0].type == "array" and len(args.named_children[0].named_children) >= 2:
                        candidate_maps.add(_text(nm))
        if candidate_maps:
            for n in _walk(root):
                if n.type == "subscript_expression":
                    obj = n.child_by_field_name("object")
                    if obj is not None and _text(obj) in candidate_maps:
                        has_strategy = True
                        break
                elif n.type == "call_expression":
                    inner = n.child_by_field_name("function")
                    if inner is not None and inner.type == "member_expression":
                        obj, prop = inner.child_by_field_name("object"), inner.child_by_field_name("property")
                        if obj is not None and prop is not None and _text(obj) in candidate_maps and _text(prop) == "get":
                            has_strategy = True
                            break
    if has_strategy:
        score += 1

    # Factory / Builder
    has_factory_builder = False
    for n in _walk(root):
        fn_name, body = "", None
        if n.type in ("function_declaration", "method_definition", "generator_function_declaration"):
            nm = n.child_by_field_name("name")
            fn_name = _text(nm) if nm is not None else ""
            body = n.child_by_field_name("body")
        elif n.type == "variable_declarator":
            nm, val = n.child_by_field_name("name"), n.child_by_field_name("value")
            if val is not None and val.type in NON_METHOD_FUNC_TYPES:
                fn_name = _text(nm) if nm is not None else ""
                body = val.child_by_field_name("body")
        if fn_name and FACTORY_NAME_RE.search(fn_name) and body is not None:
            for sub in _walk(body):
                if sub.type == "new_expression":
                    has_factory_builder = True
                    break
                if sub.type == "return_statement" and sub.named_child_count and sub.named_children[0].type == "object":
                    obj = sub.named_children[0]
                    if any(
                        c.type == "method_definition" or (
                            c.type == "pair" and c.child_by_field_name("value") is not None
                            and c.child_by_field_name("value").type in NON_METHOD_FUNC_TYPES
                        )
                        for c in obj.named_children
                    ):
                        has_factory_builder = True
                        break
        if has_factory_builder:
            break
    if not has_factory_builder:
        for cls in classes:
            ret_this = 0
            for m in _class_methods(cls).values():
                mbody = m.child_by_field_name("body")
                if mbody is not None and mbody.named_children:
                    last = mbody.named_children[-1]
                    if last.type == "return_statement" and last.named_child_count == 1 and last.named_children[0].type == "this":
                        ret_this += 1
            if ret_this >= 2:
                has_factory_builder = True
                break
    if has_factory_builder:
        score += 1

    # Observer
    has_observer = False
    for cls in classes:
        names = set(_class_methods(cls).keys())
        if (names & SUBSCRIBE_NAMES) and (names & NOTIFY_UNSUB_NAMES):
            has_observer = True
            break
    if not has_observer:
        mod_names = set()
        for n in _walk(root):
            if n.type == "function_declaration" and n.child_by_field_name("name") is not None:
                mod_names.add(_text(n.child_by_field_name("name")))
            elif n.type == "pair" and n.child_by_field_name("key") is not None:
                v = n.child_by_field_name("value")
                if v is not None and v.type in NON_METHOD_FUNC_TYPES:
                    mod_names.add(_text(n.child_by_field_name("key")).strip("'\"`"))
        if (mod_names & SUBSCRIBE_NAMES) and (mod_names & NOTIFY_UNSUB_NAMES):
            has_observer = True
    if has_observer:
        score += 1

    # DI Service
    if dip_count == 0 and any(
        _ctor_injected_count(cls) >= 1 and _class_lcom4(cls) <= 2 and len(_class_methods(cls)) <= 8
        for cls in classes
    ):
        score += 1

    # Middleware / Decorator / HOF
    has_hof = False
    for n in _walk(root):
        if n.type not in ("function_declaration", "arrow_function", "function_expression", "method_definition"):
            continue
        pnode, body = n.child_by_field_name("parameters"), n.child_by_field_name("body")
        if pnode is None or body is None:
            continue
        pnames = {_text(p.child_by_field_name("pattern") or p) for p in pnode.named_children if (p.child_by_field_name("pattern") or p).type == "identifier"}
        returned_fns = [body] if body.type in NON_METHOD_FUNC_TYPES else [
            sub.named_children[0] for sub in _walk(body)
            if sub.type == "return_statement" and sub.named_child_count == 1 and sub.named_children[0].type in NON_METHOD_FUNC_TYPES
        ]
        for rfn in returned_fns:
            rpnode, rbody = rfn.child_by_field_name("parameters"), rfn.child_by_field_name("body")
            if rbody is None:
                continue
            rparams = {_text(p.child_by_field_name("pattern") or p) for p in (rpnode.named_children if rpnode else []) if (p.child_by_field_name("pattern") or p).type == "identifier"}
            for call in _walk(rbody):
                if call.type == "call_expression":
                    callee = call.child_by_field_name("function")
                    if callee is not None and callee.type == "identifier":
                        cname = _text(callee)
                        if cname in pnames or (cname == "next" and "next" in rparams):
                            has_hof = True
                            break
            if has_hof:
                break
        if has_hof:
            break
    if has_hof:
        score += 1

    # Modular UI composition
    if state_effects <= 8 and max_fn_len <= 130:
        imported = set()
        for n in _walk(root):
            if n.type == "import_statement" and n.child_by_field_name("source") is not None:
                if _strip_quotes(_text(n.child_by_field_name("source"))).startswith(("./", "../")):
                    clause = next((c for c in n.named_children if c.type == "import_clause"), None)
                    if clause is not None:
                        for c in _walk(clause):
                            if c.type == "identifier" and PASCAL_CASE_RE.match(_text(c)):
                                imported.add(_text(c))
        if len(imported) >= 2:
            rendered = {
                _text(n.child_by_field_name("name"))
                for n in _walk(root)
                if n.type in ("jsx_opening_element", "jsx_self_closing_element")
                and n.child_by_field_name("name") is not None
                and _text(n.child_by_field_name("name")) in imported
            }
            if len(rendered) >= 2:
                score += 1

    return score


def _is_upper_const_decl_ancestor(node) -> bool:
    cur = node.parent
    while cur is not None:
        if cur.type == "variable_declarator":
            nm = cur.child_by_field_name("name")
            if nm is not None and UPPER_CONST_RE.match(_text(nm)):
                parent = cur.parent
                if parent is not None and parent.type == "lexical_declaration" and parent.children and _text(parent.children[0]) == "const":
                    return True
        if cur.type in ("statement_block", "program"):
            return False
        cur = cur.parent
    return False


def _antipattern_signals(root) -> int:
    score, magic_count, any_count = 0, 0, 0
    for n in _walk(root):
        if n.type == "catch_clause":
            body = n.child_by_field_name("body")
            if body is not None:
                stmts = body.named_children
                if len(stmts) == 0 or (len(stmts) == 1 and stmts[0].type == "expression_statement" and LOG_CALL_RE.match(_text(stmts[0]).strip())):
                    score += 1
        elif n.type == "ternary_expression":
            c, a = n.child_by_field_name("consequence"), n.child_by_field_name("alternative")
            if (c is not None and c.type == "ternary_expression") or (a is not None and a.type == "ternary_expression"):
                score += 1
        elif n.type == "number" and not _is_upper_const_decl_ancestor(n):
            try:
                if float(_text(n).replace("_", "")) not in IGNORED_MAGIC_NUMBERS:
                    magic_count += 1
            except ValueError:
                pass
        elif n.type == "predefined_type" and _text(n) == "any":
            any_count += 1
        elif n.type in LOOP_TYPES:
            body = n.child_by_field_name("body")
            if body is not None:
                for sub in _walk(body):
                    if sub.type == "call_expression" and sub.child_by_field_name("function") is not None:
                        if SIDE_EFFECT_CALL_RE.search(_text(sub.child_by_field_name("function"))):
                            score += 1
                            break
    if magic_count >= 16:
        score += 2
    elif magic_count >= 8:
        score += 1
    if any_count >= 8:
        score += 2
    elif any_count >= 4:
        score += 1
    return score


def extract_js_ts_metrics(source: str, ext: str, virtual_name: str) -> dict[str, float | int]:
    norm_ext = EXT_NORMALIZE.get(ext.lower(), ".js")
    li = lizard.analyze_file.analyze_source_code(
        virtual_name if virtual_name.endswith(norm_ext) else f"source{norm_ext}",
        source,
    )
    funcs = li.function_list
    ccs = [f.cyclomatic_complexity for f in funcs]
    lens = [f.length for f in funcs]
    params = [f.parameter_count for f in funcs]

    root = PARSERS[norm_ext].parse(source.encode("utf8")).root_node
    classes = [n for n in _walk(root) if n.is_named and n.type in CLASS_TYPES]
    fnodes = [n for n in _walk(root) if n.is_named and n.type in FUNCTION_TYPES]
    depths = [_max_nesting(f) for f in fnodes] or [_max_nesting(root)]
    lcoms = [_class_lcom4(c) for c in classes]
    method_counts = [len(_class_methods(c)) for c in classes]
    imp_count, modules = _collect_imports(root)

    has_ui_ast = any(
        n.type in JSX_NODE_TYPES or (n.type == "call_expression" and _call_callee_name(n) in REACT_UI_HOOKS)
        for n in _walk(root)
    )
    loop_count = sum(1 for n in _walk(root) if n.type in LOOP_TYPES)
    max_cc = max(ccs, default=0)
    max_fn_len = max(lens, default=0)
    max_methods = max(method_counts, default=0)
    state_effects = sum(
        1 for n in _walk(root) if n.type == "call_expression" and _call_callee_name(n) in REACT_STATE_HOOKS
    ) + sum(_class_state_field_count(c) for c in classes)
    dip_count = _dip_count(root)
    lsp_count = _lsp_count(root, classes)
    max_iface = _isp_max_members(root)

    return ordered_metrics({
        "loc": li.nloc,
        "function_count": len(funcs),
        "class_count": len(classes),
        "export_count": _count_exports(root),
        "avg_cyclomatic_complexity": avg_round(ccs),
        "max_cyclomatic_complexity": max_cc,
        "avg_function_length": avg_round(lens),
        "max_function_length": max_fn_len,
        "avg_nesting_depth": avg_round(depths),
        "max_nesting_depth": max(depths, default=0),
        "callback_nesting_depth": _callback_nesting_depth(root),
        "avg_params_per_function": avg_round(params),
        "import_count": imp_count,
        "external_dependency_count": _external_deps(modules),
        "efferent_coupling": len(set(modules)),
        "law_of_demeter_violations": _law_of_demeter_violations(root),
        "global_mutable_state_count": _global_mutable_state_count(root),
        "avg_lcom": avg_round(lcoms),
        "max_lcom": max(lcoms, default=0),
        "duplicate_code_ratio": duplicate_ratio(source),
        "state_and_effect_count": state_effects,
        "max_methods_per_class": max_methods,
        "concern_layer_count": detect_concern_layers(source, max_cc, max_methods, loop_count, has_ui_ast=has_ui_ast),
        "ocp_switch_typecheck_count": _ocp_count(root),
        "lsp_violation_count": lsp_count,
        "isp_max_interface_members": max_iface,
        "dip_concrete_instantiation_count": dip_count,
        "di_abstraction_ratio": _di_abstraction_ratio(root, classes, len(funcs)),
        "design_pattern_signal_count": _design_pattern_signals(root, classes, dip_count, state_effects, max_fn_len, lsp_count, max_iface),
        "antipattern_signal_count": _antipattern_signals(root),
    })
