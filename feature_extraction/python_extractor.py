"""Native Python AST + Lizard extractor producing the canonical 30 SDA/SOLID features."""

from __future__ import annotations

import ast
import builtins
import re
import sys

import lizard

from .constants import (
    FACTORY_NAME_RE,
    FLUENT_METHODS,
    IGNORED_MAGIC_NUMBERS,
    NOTIFY_UNSUB_NAMES,
    PASCAL_CASE_RE,
    SUBSCRIBE_NAMES,
    UPPER_CONST_RE,
    avg_round,
    detect_concern_layers,
    duplicate_ratio,
    ordered_metrics,
)

_PY_BUILTINS = set(dir(builtins))
_STDLIB_NAMES = set(getattr(sys, "stdlib_module_names", ()))
_SIDE_EFFECT_RE = re.compile(r"\b(?:requests\.|httpx\.|urllib\.|open\(|cursor\.execute|session\.execute)\b")
_LOG_RE = re.compile(r"^(?:print|logging\.|logger\.|self\.logger\.)")
_ABSTRACT_BASES = {"ABC", "ABCMeta", "Protocol", "Generic"}
_SCHEMA_BASES = {"BaseModel", "TypedDict", "NamedTuple"}
_BUILTIN_TYPES = {"int", "str", "float", "bool", "bytes", "list", "dict", "set", "tuple", "object", "Exception", "ValueError", "TypeError", "RuntimeError"}


def _max_nesting_ast(node: ast.AST, is_func: bool = False) -> int:
    best = 0
    control = (ast.If, ast.For, ast.AsyncFor, ast.While, ast.Try, ast.With, ast.AsyncWith)
    match_type = getattr(ast, "Match", None)
    if match_type is not None:
        control = control + (match_type,)

    def _visit(cur: ast.AST, depth: int, parent: ast.AST | None) -> None:
        nonlocal best
        if cur is not node and isinstance(cur, (ast.FunctionDef, ast.AsyncFunctionDef, ast.ClassDef, ast.Lambda)):
            return
        nd = depth
        if cur is not node and isinstance(cur, control):
            # Treat `elif` as same nesting level rather than deeper
            is_elif = (
                isinstance(cur, ast.If)
                and isinstance(parent, ast.If)
                and len(parent.orelse) == 1
                and parent.orelse[0] is cur
            )
            if not is_elif:
                nd = depth + 1
                if nd > best:
                    best = nd
        for child in ast.iter_child_nodes(cur):
            _visit(child, nd, cur)

    _visit(node, 0, None)
    return best


def _callback_nesting_depth(tree: ast.AST) -> int:
    best = 0

    def _visit(cur: ast.AST, depth: int, in_call_arg: bool) -> None:
        nonlocal best
        nd = depth
        if isinstance(cur, ast.Lambda) and in_call_arg:
            nd = depth + 1
            best = max(best, nd)
        if isinstance(cur, ast.Call):
            for arg in cur.args:
                _visit(arg, nd, True)
            for kw in cur.keywords:
                _visit(kw.value, nd, True)
            _visit(cur.func, nd, False)
            return
        for child in ast.iter_child_nodes(cur):
            _visit(child, nd, False)

    _visit(tree, 0, False)
    return best


def _count_imports(tree: ast.Module) -> tuple[int, list[str], int]:
    count = 0
    modules: list[str] = []
    ext_pkgs: set[str] = set()
    for n in ast.walk(tree):
        if isinstance(n, ast.Import):
            count += len(n.names)
            for alias in n.names:
                modules.append(alias.name)
                top = alias.name.split(".")[0]
                if top and top not in _STDLIB_NAMES:
                    ext_pkgs.add(top)
        elif isinstance(n, ast.ImportFrom):
            count += 1
            mod = n.module or ""
            if n.level > 0:
                modules.append(f".{mod}")
            elif mod:
                modules.append(mod)
                top = mod.split(".")[0]
                if top and top not in _STDLIB_NAMES:
                    ext_pkgs.add(top)
    return count, modules, len(ext_pkgs)


def _count_exports(tree: ast.Module) -> int:
    for stmt in tree.body:
        if isinstance(stmt, ast.Assign):
            for t in stmt.targets:
                if isinstance(t, ast.Name) and t.id == "__all__" and isinstance(stmt.value, (ast.List, ast.Tuple, ast.Set)):
                    return len(stmt.value.elts)
    return sum(
        1 for stmt in tree.body
        if isinstance(stmt, (ast.FunctionDef, ast.AsyncFunctionDef, ast.ClassDef)) and not stmt.name.startswith("_")
    )


def _law_of_demeter(tree: ast.AST) -> int:
    violations = 0
    ignore_roots = {"self", "cls", "os", "sys", "math", "json", "re", "typing", "logging", "datetime", "pathlib", "asyncio"}
    parent_map = {child: parent for parent in ast.walk(tree) for child in ast.iter_child_nodes(parent)}
    for n in ast.walk(tree):
        if not isinstance(n, ast.Attribute):
            continue
        p = parent_map.get(n)
        if isinstance(p, ast.Attribute) and p.value is n:
            continue
        if isinstance(p, ast.Call) and p.func is n:
            gp = parent_map.get(p)
            if isinstance(gp, ast.Attribute) and gp.value is p:
                continue
        hops: list[str] = []
        cur: ast.AST = n
        while True:
            if isinstance(cur, ast.Attribute):
                hops.append(cur.attr)
                cur = cur.value
            elif isinstance(cur, ast.Call) and isinstance(cur.func, ast.Attribute):
                cur = cur.func
            elif isinstance(cur, ast.Subscript):
                cur = cur.value
            else:
                break
        hops.reverse()
        non_fluent = [h for h in hops if h not in FLUENT_METHODS]
        if isinstance(cur, ast.Name) and cur.id in ("self", "cls"):
            if len(non_fluent) >= 3:
                violations += 1
        elif isinstance(cur, ast.Name) and cur.id in ignore_roots:
            if len(non_fluent) >= 4:
                violations += 1
        elif len(non_fluent) >= 3:
            violations += 1
    return violations


def _global_mutable_state(tree: ast.Module) -> int:
    count = 0
    global_names = set()
    for n in ast.walk(tree):
        if isinstance(n, ast.Global):
            global_names.update(n.names)
    count += len(global_names)
    for stmt in tree.body:
        if isinstance(stmt, ast.Assign):
            for t in stmt.targets:
                if isinstance(t, ast.Name):
                    nm = t.id
                    if nm in ("__all__",) or UPPER_CONST_RE.match(nm) or nm.startswith("_"):
                        continue
                    # Ignore module-level logger or immutable type alias / dispatch dict
                    if isinstance(stmt.value, ast.Dict):
                        continue
                    if isinstance(stmt.value, ast.Call) and isinstance(stmt.value.func, ast.Attribute) and stmt.value.func.attr == "getLogger":
                        continue
                    count += 1
        elif isinstance(stmt, ast.AnnAssign) and isinstance(stmt.target, ast.Name) and stmt.value is not None:
            nm = stmt.target.id
            if not UPPER_CONST_RE.match(nm) and not nm.startswith("_") and not isinstance(stmt.value, ast.Dict):
                count += 1
    return count


def _base_name(base: ast.expr) -> str:
    if isinstance(base, ast.Name):
        return base.id
    if isinstance(base, ast.Subscript) and isinstance(base.value, ast.Name):
        return base.value.id
    if isinstance(base, ast.Attribute):
        return base.attr
    return ""


def _is_abstract_class(cls: ast.ClassDef) -> bool:
    for b in cls.bases:
        if _base_name(b) in _ABSTRACT_BASES:
            return True
    return False


def _is_dataclass(cls: ast.ClassDef) -> bool:
    for dec in cls.decorator_list:
        nm = dec.id if isinstance(dec, ast.Name) else (dec.func.id if isinstance(dec, ast.Call) and isinstance(dec.func, ast.Name) else "")
        if nm == "dataclass":
            return True
    return False


def _class_methods(cls: ast.ClassDef) -> list[ast.FunctionDef | ast.AsyncFunctionDef]:
    return [
        s for s in cls.body
        if isinstance(s, (ast.FunctionDef, ast.AsyncFunctionDef)) and not (s.name.startswith("__") and s.name.endswith("__"))
    ]


def _is_schema_class(cls: ast.ClassDef) -> bool:
    return _is_dataclass(cls) or any(_base_name(b) in _SCHEMA_BASES for b in cls.bases)


def _class_state_fields(cls: ast.ClassDef) -> int:
    if _is_schema_class(cls):
        return 0
    fields = set()
    for s in cls.body:
        if isinstance(s, ast.AnnAssign) and isinstance(s.target, ast.Name):
            fields.add(s.target.id)
        elif isinstance(s, ast.FunctionDef) and s.name == "__init__":
            for n in ast.walk(s):
                if isinstance(n, ast.Assign):
                    for t in n.targets:
                        if isinstance(t, ast.Attribute) and isinstance(t.value, ast.Name) and t.value.id == "self":
                            fields.add(t.attr)
                elif isinstance(n, ast.AnnAssign) and isinstance(n.target, ast.Attribute) and isinstance(n.target.value, ast.Name) and n.target.value.id == "self":
                    fields.add(n.target.attr)
    return len(fields)


def _class_lcom4(cls: ast.ClassDef) -> int:
    methods = _class_methods(cls)
    if not methods:
        return 0
    names = {m.name for m in methods}
    parent = {m.name: m.name for m in methods}

    def find(x: str) -> str:
        while parent[x] != x:
            parent[x] = parent[parent[x]]
            x = parent[x]
        return x

    def union(a: str, b: str) -> None:
        parent[find(a)] = find(b)

    field_users: dict[str, list[str]] = {}
    for m in methods:
        for n in ast.walk(m):
            if isinstance(n, ast.Attribute) and isinstance(n.value, ast.Name) and n.value.id == "self":
                if n.attr in names:
                    union(m.name, n.attr)
                else:
                    field_users.setdefault(n.attr, []).append(m.name)
    for users in field_users.values():
        for u in users[1:]:
            union(users[0], u)
    return len({find(m.name) for m in methods})


def _ctor_injected_count(cls: ast.ClassDef) -> int:
    injected = set()
    for s in cls.body:
        if isinstance(s, ast.FunctionDef) and s.name == "__init__":
            args = [a.arg for a in s.args.args if a.arg != "self"]
            arg_set = set(args)
            for n in ast.walk(s):
                if isinstance(n, ast.Assign):
                    if isinstance(n.value, ast.Name) and n.value.id in arg_set:
                        for t in n.targets:
                            if isinstance(t, ast.Attribute) and isinstance(t.value, ast.Name) and t.value.id == "self":
                                injected.add(n.value.id)
                elif isinstance(n, ast.AnnAssign) and isinstance(n.value, ast.Name) and n.value.id in arg_set:
                    if isinstance(n.target, ast.Attribute) and isinstance(n.target.value, ast.Name) and n.target.value.id == "self":
                        injected.add(n.value.id)
    return len(injected)


def _has_decorator(fn: ast.FunctionDef | ast.AsyncFunctionDef, names: set[str]) -> bool:
    for d in fn.decorator_list:
        nm = d.id if isinstance(d, ast.Name) else (d.attr if isinstance(d, ast.Attribute) else "")
        if nm in names:
            return True
    return False


def _ocp_count(tree: ast.AST) -> int:
    count = 0
    parent_map = {child: parent for parent in ast.walk(tree) for child in ast.iter_child_nodes(parent)}
    match_type = getattr(ast, "Match", None)
    for n in ast.walk(tree):
        if match_type is not None and isinstance(n, match_type):
            if len(n.cases) >= 3:
                count += len(n.cases)
        elif isinstance(n, ast.Call) and isinstance(n.func, ast.Name) and n.func.id in ("isinstance", "issubclass"):
            count += 1
        elif isinstance(n, ast.Compare) and isinstance(n.left, ast.Call) and isinstance(n.left.func, ast.Name) and n.left.func.id == "type":
            count += 1
        elif isinstance(n, ast.If):
            p = parent_map.get(n)
            if isinstance(p, ast.If) and len(p.orelse) == 1 and p.orelse[0] is n:
                continue
            branches, cur = 1, n
            while cur.orelse:
                if len(cur.orelse) == 1 and isinstance(cur.orelse[0], ast.If):
                    branches += 1
                    cur = cur.orelse[0]
                else:
                    branches += 1
                    break
            if branches >= 4:
                count += branches
    return count


def _lsp_count(tree: ast.AST, classes: list[ast.ClassDef]) -> int:
    count = 0
    for cls in classes:
        is_abs = _is_abstract_class(cls)
        has_real_base = any(_base_name(b) not in _ABSTRACT_BASES and not _base_name(b).endswith("Error") and _base_name(b) != "Exception" for b in cls.bases)
        for m in _class_methods(cls):
            if is_abs or _has_decorator(m, {"abstractmethod"}):
                continue
            body = [st for st in m.body if not (isinstance(st, ast.Expr) and isinstance(st.value, ast.Constant) and isinstance(st.value.value, str))]
            if len(body) == 1:
                st = body[0]
                if isinstance(st, ast.Raise):
                    exc = st.exc
                    nm = ""
                    if isinstance(exc, ast.Name):
                        nm = exc.id
                    elif isinstance(exc, ast.Call) and isinstance(exc.func, ast.Name):
                        nm = exc.func.id
                    if nm == "NotImplementedError":
                        count += 1
                elif has_real_base and (isinstance(st, ast.Pass) or (isinstance(st, ast.Expr) and isinstance(st.value, ast.Constant) and st.value.value is Ellipsis)):
                    count += 1
    for fn in [n for n in ast.walk(tree) if isinstance(n, (ast.FunctionDef, ast.AsyncFunctionDef))]:
        for sub in ast.walk(fn):
            if isinstance(sub, ast.Call) and isinstance(sub.func, ast.Name) and sub.func.id == "isinstance" and len(sub.args) >= 2:
                arg2 = sub.args[1]
                if isinstance(arg2, ast.Name) and arg2.id not in _BUILTIN_TYPES:
                    count += 1
    return count


def _dip_count(classes: list[ast.ClassDef], all_funcs: list[ast.FunctionDef | ast.AsyncFunctionDef]) -> int:
    dataclass_names = {c.name for c in classes if _is_dataclass(c)}
    abs_names = {c.name for c in classes if _is_abstract_class(c)}
    count = 0
    for fn in all_funcs:
        if FACTORY_NAME_RE.search(fn.name):
            continue
        for sub in ast.walk(fn):
            if isinstance(sub, ast.Call) and isinstance(sub.func, ast.Name):
                nm = sub.func.id
                if (
                    PASCAL_CASE_RE.match(nm)
                    and nm not in _PY_BUILTINS
                    and nm not in dataclass_names
                    and nm not in abs_names
                    and not nm.endswith(("Error", "Exception", "Warning"))
                ):
                    count += 1
    return count


def _antipatterns(tree: ast.AST) -> int:
    score, magic_count, any_count = 0, 0, 0
    for n in ast.walk(tree):
        if isinstance(n, ast.ExceptHandler):
            stmts = n.body
            if n.type is None:
                score += 1
            elif len(stmts) == 1 and isinstance(stmts[0], ast.Pass):
                score += 1
            elif len(stmts) == 1 and isinstance(stmts[0], ast.Expr) and _LOG_RE.match(ast.unparse(stmts[0]) if hasattr(ast, "unparse") else ""):
                score += 1
        elif isinstance(n, ast.IfExp) and (isinstance(n.body, ast.IfExp) or isinstance(n.orelse, ast.IfExp)):
            score += 1
        elif isinstance(n, ast.Name) and n.id == "Any":
            any_count += 1
        elif isinstance(n, (ast.For, ast.AsyncFor, ast.While)):
            for sub in ast.walk(n):
                if isinstance(sub, ast.Call) and hasattr(ast, "unparse") and _SIDE_EFFECT_RE.search(ast.unparse(sub.func)):
                    score += 1
                    break
    # Count magic numbers outside UPPER_CASE assignments
    upper_nodes = set()
    for n in ast.walk(tree):
        if isinstance(n, ast.Assign) and all(isinstance(t, ast.Name) and UPPER_CONST_RE.match(t.id) for t in n.targets):
            for sub in ast.walk(n.value):
                upper_nodes.add(id(sub))
    for n in ast.walk(tree):
        if isinstance(n, ast.Constant) and isinstance(n.value, (int, float)) and not isinstance(n.value, bool):
            if id(n) not in upper_nodes and float(n.value) not in IGNORED_MAGIC_NUMBERS:
                magic_count += 1
    if magic_count >= 16:
        score += 2
    elif magic_count >= 8:
        score += 1
    if any_count >= 8:
        score += 2
    elif any_count >= 4:
        score += 1
    return score


def extract_python_metrics(source: str, virtual_name: str = "source.py") -> dict[str, float | int]:
    li = lizard.analyze_file.analyze_source_code(
        virtual_name if virtual_name.endswith(".py") else "source.py",
        source,
    )
    funcs = li.function_list
    ccs = [f.cyclomatic_complexity for f in funcs]
    lens = [f.length for f in funcs]
    params = [f.parameter_count for f in funcs]

    try:
        tree = ast.parse(source)
    except SyntaxError:
        from .polyglot_ast_extractor import extract_polyglot_ast_metrics
        return extract_polyglot_ast_metrics(source, ".py", virtual_name)

    classes = [n for n in ast.walk(tree) if isinstance(n, ast.ClassDef)]
    all_funcs = [n for n in ast.walk(tree) if isinstance(n, (ast.FunctionDef, ast.AsyncFunctionDef))]
    depths = [_max_nesting_ast(f, True) for f in all_funcs] or [_max_nesting_ast(tree, False)]
    lcoms = [_class_lcom4(c) for c in classes]
    method_counts = [len(_class_methods(c)) for c in classes]
    imp_count, modules, ext_deps = _count_imports(tree)

    abs_classes = [c for c in classes if _is_abstract_class(c)]
    abs_names = {c.name for c in abs_classes}
    isp_max = max((len(_class_methods(c)) + sum(1 for s in c.body if isinstance(s, ast.AnnAssign)) for c in abs_classes), default=0)

    max_cc = max(ccs, default=0)
    max_methods = max(method_counts, default=0)
    loop_count = sum(1 for n in ast.walk(tree) if isinstance(n, (ast.For, ast.AsyncFor, ast.While)))
    state_effects = sum(_class_state_fields(c) for c in classes)
    dip_count = _dip_count(classes, all_funcs)
    lsp_count = _lsp_count(tree, classes)

    # DI abstraction ratio
    contracts = len(abs_classes) + sum(1 for f in all_funcs if _has_decorator(f, {"abstractmethod"}))
    di_injections = sum(_ctor_injected_count(c) for c in classes)
    for fn in tree.body:
        if isinstance(fn, (ast.FunctionDef, ast.AsyncFunctionDef)):
            arg_names = {a.arg for a in fn.args.args}
            called = {
                sub.func.id if isinstance(sub.func, ast.Name) else (sub.func.value.id if isinstance(sub.func, ast.Attribute) and isinstance(sub.func.value, ast.Name) else "")
                for sub in ast.walk(fn)
                if isinstance(sub, ast.Call)
            }
            di_injections += len(arg_names & called)
    di_ratio = round((contracts + di_injections) / max(1, len(classes) + len(all_funcs)), 3)

    # Design pattern signals
    pat_score = 0
    if lsp_count == 0 and isp_max <= 10 and any(_base_name(b) in abs_names for c in classes for b in c.bases):
        pat_score += 1
    elif any(isinstance(s, ast.Assign) and isinstance(s.value, ast.Dict) and len(s.value.keys) >= 2 and all(isinstance(v, (ast.Name, ast.Lambda)) for v in s.value.values) for s in ast.walk(tree)):
        pat_score += 1
    has_fb = any(FACTORY_NAME_RE.search(f.name) for f in all_funcs) or any(
        sum(1 for m in _class_methods(c) if m.body and isinstance(m.body[-1], ast.Return) and isinstance(m.body[-1].value, ast.Name) and m.body[-1].value.id == "self") >= 2
        for c in classes
    )
    if has_fb:
        pat_score += 1
    if any((({m.name for m in _class_methods(c)} & SUBSCRIBE_NAMES) and ({m.name for m in _class_methods(c)} & NOTIFY_UNSUB_NAMES)) for c in classes):
        pat_score += 1
    if dip_count == 0 and any(_ctor_injected_count(c) >= 1 and _class_lcom4(c) <= 2 and len(_class_methods(c)) <= 8 for c in classes):
        pat_score += 1
    if any(
        any(isinstance(s, (ast.FunctionDef, ast.AsyncFunctionDef)) for s in f.body)
        and any(isinstance(s, ast.Return) and isinstance(s.value, ast.Name) for s in f.body)
        for f in all_funcs
    ):
        pat_score += 1

    # Also recognize clean idiomatic dataclass / DTO schema module with zero violations
    if pat_score == 0 and any(_is_schema_class(c) for c in classes) and lsp_count == 0 and max_cc <= 6:
        pat_score += 1

    return ordered_metrics({
        "loc": li.nloc,
        "function_count": len(funcs),
        "class_count": len(classes),
        "export_count": _count_exports(tree),
        "avg_cyclomatic_complexity": avg_round(ccs),
        "max_cyclomatic_complexity": max_cc,
        "avg_function_length": avg_round(lens),
        "max_function_length": max(lens, default=0),
        "avg_nesting_depth": avg_round(depths),
        "max_nesting_depth": max(depths, default=0),
        "callback_nesting_depth": _callback_nesting_depth(tree),
        "avg_params_per_function": avg_round(params),
        "import_count": imp_count,
        "external_dependency_count": ext_deps,
        "efferent_coupling": len(set(modules)),
        "law_of_demeter_violations": _law_of_demeter(tree),
        "global_mutable_state_count": _global_mutable_state(tree),
        "avg_lcom": avg_round(lcoms),
        "max_lcom": max(lcoms, default=0),
        "duplicate_code_ratio": duplicate_ratio(source),
        "state_and_effect_count": state_effects,
        "max_methods_per_class": max_methods,
        "concern_layer_count": detect_concern_layers(source, max_cc, max_methods, loop_count),
        "ocp_switch_typecheck_count": _ocp_count(tree),
        "lsp_violation_count": lsp_count,
        "isp_max_interface_members": isp_max,
        "dip_concrete_instantiation_count": dip_count,
        "di_abstraction_ratio": di_ratio,
        "design_pattern_signal_count": pat_score,
        "antipattern_signal_count": _antipatterns(tree),
    })
