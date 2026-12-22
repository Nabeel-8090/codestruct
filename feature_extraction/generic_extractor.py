"""Universal Lizard + lexical fallback extractor for any programming language."""

from __future__ import annotations

import re

import lizard

from .constants import (
    FACTORY_NAME_RE,
    LANGUAGE_REGISTRY,
    LSP_THROW_RE,
    NOTIFY_UNSUB_NAMES,
    SUBSCRIBE_NAMES,
    avg_round,
    detect_concern_layers,
    duplicate_ratio,
    ordered_metrics,
)

_IMPORT_RE = re.compile(
    r"^\s*(?:import|from\s+\S+\s+import|use|require|include|#include|using|require_relative)\b[^\n;]*",
    re.MULTILINE,
)
_CLASS_RE = re.compile(r"\b(?:class|struct|record|actor|module|protocol|trait|interface)\s+[A-Z]\w*")
_INTERFACE_RE = re.compile(r"\b(?:interface|trait|protocol|abstract\s+class)\s+\w+")
_SWITCH_CASE_RE = re.compile(r"\b(?:case|when)\b[^:\n]*[:=>]")
_LOOP_RE = re.compile(r"\b(?:for|while|loop|foreach|repeat)\b")
_EMPTY_CATCH_RE = re.compile(r"\b(?:catch|rescue)\b[^{]*\{\s*\}")
_MAGIC_NUM_RE = re.compile(r"(?<![A-Za-z0-9_])([3-9]|[1-9]\d{1,4})(?![A-Za-z0-9_])")
_CHAIN_RE = re.compile(r"\b\w+(?:(?:\.|->)\w+){3,}\b")
_NEW_RE = re.compile(r"\bnew\s+[A-Z]\w*\s*\(")
_GLOBAL_VAR_RE = re.compile(r"^(?:var|let|mut|static|global)\s+[a-z_]\w*\s*=", re.MULTILINE)
_PUBLIC_EXPORT_RE = re.compile(r"^(?:pub\s+|public\s+|export\s+|module\.exports)", re.MULTILINE)


def _brace_nesting(source: str) -> int:
    depth = 0
    best = 0
    for ch in source:
        if ch == "{":
            depth += 1
            if depth > best:
                best = depth
        elif ch == "}":
            depth = max(0, depth - 1)
    return max(0, best - 1) if best > 0 else 0


def extract_generic_metrics(source: str, ext: str, virtual_name: str = "") -> dict[str, float | int]:
    """Extract all 30 features using Lizard plus universal lexical/structural heuristics."""
    meta = LANGUAGE_REGISTRY.get(ext.lower())
    liz_ext = meta["lizard_ext"] if meta else ".c"
    target_name = f"source{liz_ext}" if not virtual_name else (
        virtual_name if virtual_name.lower().endswith(liz_ext) else f"source{liz_ext}"
    )

    try:
        li = lizard.analyze_file.analyze_source_code(target_name, source)
    except Exception:
        li = lizard.analyze_file.analyze_source_code("source.c", source)

    funcs = li.function_list
    ccs = [f.cyclomatic_complexity for f in funcs]
    lens = [f.length for f in funcs]
    params = [f.parameter_count for f in funcs]

    imports = _IMPORT_RE.findall(source)
    unique_imports = len({line.strip() for line in imports})
    class_count = len(_CLASS_RE.findall(source))
    iface_count = len(_INTERFACE_RE.findall(source))
    loop_count = len(_LOOP_RE.findall(source))
    max_cc = max(ccs, default=0)
    max_nest = _brace_nesting(source)

    ocp_hits = 0
    switch_cases = len(_SWITCH_CASE_RE.findall(source))
    if switch_cases >= 4:
        ocp_hits += switch_cases

    lsp_hits = len(LSP_THROW_RE.findall(source))
    lod_hits = len(_CHAIN_RE.findall(source))
    new_hits = len(_NEW_RE.findall(source))
    if any(FACTORY_NAME_RE.search(f.name) for f in funcs):
        new_hits = max(0, new_hits - 1)

    anti_hits = len(_EMPTY_CATCH_RE.findall(source))
    magic_hits = len(_MAGIC_NUM_RE.findall(source))
    if magic_hits >= 16:
        anti_hits += 2
    elif magic_hits >= 8:
        anti_hits += 1

    fn_names = {f.name for f in funcs}
    pat_score = 0
    if iface_count >= 1 and lsp_hits == 0:
        pat_score += 1
    if any(FACTORY_NAME_RE.search(nm) for nm in fn_names):
        pat_score += 1
    if (fn_names & SUBSCRIBE_NAMES) and (fn_names & NOTIFY_UNSUB_NAMES):
        pat_score += 1

    di_ratio = round(iface_count / max(1, class_count + len(funcs)), 3)

    return ordered_metrics({
        "loc": li.nloc,
        "function_count": len(funcs),
        "class_count": class_count,
        "export_count": len(_PUBLIC_EXPORT_RE.findall(source)),
        "avg_cyclomatic_complexity": avg_round(ccs),
        "max_cyclomatic_complexity": max_cc,
        "avg_function_length": avg_round(lens),
        "max_function_length": max(lens, default=0),
        "avg_nesting_depth": round(max_nest * 0.5, 3) if max_nest else 0,
        "max_nesting_depth": max_nest,
        "callback_nesting_depth": 0,
        "avg_params_per_function": avg_round(params),
        "import_count": len(imports),
        "external_dependency_count": max(0, unique_imports - sum(1 for i in imports if "./" in i or "../" in i)),
        "efferent_coupling": unique_imports,
        "law_of_demeter_violations": lod_hits,
        "global_mutable_state_count": len(_GLOBAL_VAR_RE.findall(source)),
        "avg_lcom": 0,
        "max_lcom": 0,
        "duplicate_code_ratio": duplicate_ratio(source),
        "state_and_effect_count": 0,
        "max_methods_per_class": 0,
        "concern_layer_count": detect_concern_layers(source, max_cc, 0, loop_count),
        "ocp_switch_typecheck_count": ocp_hits,
        "lsp_violation_count": lsp_hits,
        "isp_max_interface_members": 0,
        "dip_concrete_instantiation_count": new_hits,
        "di_abstraction_ratio": di_ratio,
        "design_pattern_signal_count": pat_score,
        "antipattern_signal_count": anti_hits,
    })
