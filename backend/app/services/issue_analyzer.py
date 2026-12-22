"""Transparent, configurable SDA/SOLID metric-based structural issue analyzer."""

from __future__ import annotations

from typing import Mapping

from backend.app.core.config import ISSUE_THRESHOLDS
from backend.app.schemas.analysis import IssueItem


def _check_pair(
    issues: list[IssueItem],
    features: Mapping[str, float | int],
    *,
    issue_id: str,
    title: str,
    category: str,
    primary_metric: str,
    secondary_metric: str | None,
    high_desc: str,
    warn_desc: str,
    recommendation: str,
) -> None:
    primary_val = float(features.get(primary_metric, 0.0))
    primary_rule = ISSUE_THRESHOLDS[primary_metric]

    secondary_val = float(features.get(secondary_metric, 0.0)) if secondary_metric else 0.0
    secondary_rule = ISSUE_THRESHOLDS[secondary_metric] if secondary_metric else None

    if primary_val >= primary_rule.high or (secondary_rule and secondary_val >= secondary_rule.high):
        use_primary = primary_val >= primary_rule.high
        metric = primary_metric if use_primary else str(secondary_metric)
        val = primary_val if use_primary else secondary_val
        thresh = primary_rule.high if use_primary else secondary_rule.high  # type: ignore[union-attr]
        issues.append(
            IssueItem(
                id=issue_id,
                title=title,
                category=category,
                severity="high",
                metric=metric,
                value=round(val, 3),
                threshold=thresh,
                description=high_desc,
                recommendation=recommendation,
            )
        )
        return

    if primary_val >= primary_rule.warn or (secondary_rule and secondary_val >= secondary_rule.warn):
        use_primary = primary_val >= primary_rule.warn
        metric = primary_metric if use_primary else str(secondary_metric)
        val = primary_val if use_primary else secondary_val
        thresh = primary_rule.warn if use_primary else secondary_rule.warn  # type: ignore[union-attr]
        issues.append(
            IssueItem(
                id=issue_id,
                title=title,
                category=category,
                severity="warning",
                metric=metric,
                value=round(val, 3),
                threshold=thresh,
                description=warn_desc,
                recommendation=recommendation,
            )
        )


def analyze_potential_issues(
    features: Mapping[str, float | int],
    *,
    include_fallback: bool = False,
) -> list[IssueItem]:
    """Identify SDA/SOLID/pattern concerns using documented heuristic thresholds."""
    issues: list[IssueItem] = []

    # ---- SRP (Single Responsibility Principle)
    _check_pair(
        issues,
        features,
        issue_id="god_class_methods",
        title="God Class (Too Many Methods)",
        category="SRP",
        primary_metric="max_methods_per_class",
        secondary_metric=None,
        high_desc="A class defines too many methods, concentrating multiple unrelated responsibilities.",
        warn_desc="Class method count is growing large; verify each group of methods serves one responsibility.",
        recommendation="Split into smaller, focused services or extract cohesive collaborators using the Facade pattern.",
    )
    _check_pair(
        issues,
        features,
        issue_id="component_state_sprawl",
        title="Component / State Sprawl",
        category="SRP",
        primary_metric="state_and_effect_count",
        secondary_metric=None,
        high_desc="Excessive state hooks, effects, or mutable fields indicate a bloated component or stateful class.",
        warn_desc="High number of state/effect bindings suggests this module manages multiple UI or state concerns.",
        recommendation="Decompose into child components, extract custom hooks/useReducer, or isolate domain state.",
    )
    _check_pair(
        issues,
        features,
        issue_id="excessive_function_length",
        title="Long Functions",
        category="SRP",
        primary_metric="max_function_length",
        secondary_metric="avg_function_length",
        high_desc="Large function bodies combine multiple responsibilities and are harder to reason about or test.",
        warn_desc="Function lengths exceed typical small-unit guidelines; extracting focused helpers could help.",
        recommendation="Break large functions into cohesive single-purpose helpers with clear input/output contracts.",
    )

    # ---- Separation of Concerns (SoC)
    _check_pair(
        issues,
        features,
        issue_id="mixed_architectural_layers",
        title="Mixed Architectural Layers",
        category="SoC",
        primary_metric="concern_layer_count",
        secondary_metric=None,
        high_desc="This file mixes 4+ layers (UI, HTTP, DB/storage, auth, messaging, or heavy domain logic).",
        warn_desc="Multiple architectural layers coexist in one file, blurring presentation, transport, and data boundaries.",
        recommendation="Apply layered architecture: separate UI views, API clients/controllers, repositories, and domain services.",
    )

    # ---- OCP (Open/Closed Principle)
    _check_pair(
        issues,
        features,
        issue_id="ocp_rigid_dispatch",
        title="Rigid Type / Switch Dispatch",
        category="OCP",
        primary_metric="ocp_switch_typecheck_count",
        secondary_metric=None,
        high_desc="Large switch statements, long else-if chains, or type checks force modifying this file for every new variant.",
        warn_desc="Branching on type tags or switch cases is elevated and may resist extension.",
        recommendation="Replace branching with the Strategy pattern, polymorphism, or a dictionary/Map dispatch table.",
    )

    # ---- LSP (Liskov Substitution Principle)
    _check_pair(
        issues,
        features,
        issue_id="lsp_broken_subtype",
        title="Broken Subtype Substitutability",
        category="LSP",
        primary_metric="lsp_violation_count",
        secondary_metric=None,
        high_desc="Multiple unimplemented/throwing overrides or non-builtin instanceof checks break subtype contracts.",
        warn_desc="Detected stubbed override, empty inherited method, or concrete instanceof check.",
        recommendation="Prefer composition over inheritance and split base classes/interfaces into honest capability contracts.",
    )

    # ---- ISP (Interface Segregation Principle)
    _check_pair(
        issues,
        features,
        issue_id="isp_fat_interface",
        title="Fat Interface Contract",
        category="ISP",
        primary_metric="isp_max_interface_members",
        secondary_metric=None,
        high_desc="An interface or abstract contract exposes 12+ members, forcing clients to depend on methods they do not use.",
        warn_desc="An interface or props contract is fairly broad; check whether consumers only use a subset of its members.",
        recommendation="Split fat interfaces into smaller role-specific interfaces (e.g. Reader, Writer, Notifier).",
    )

    # ---- DIP (Dependency Inversion Principle)
    _check_pair(
        issues,
        features,
        issue_id="dip_concrete_instantiation",
        title="Hardcoded Concrete Dependencies",
        category="DIP",
        primary_metric="dip_concrete_instantiation_count",
        secondary_metric=None,
        high_desc="Multiple non-builtin classes are instantiated directly with `new`, tightly binding logic to concrete implementations.",
        warn_desc="Direct `new` instantiation of collaborators reduces testability and flexibility.",
        recommendation="Inject abstractions via constructor/function parameters or encapsulate construction in a Factory.",
    )

    # ---- Coupling
    _check_pair(
        issues,
        features,
        issue_id="high_efferent_coupling",
        title="High Efferent Coupling",
        category="Coupling",
        primary_metric="efferent_coupling",
        secondary_metric=None,
        high_desc="This module depends on many distinct internal and external modules, amplifying ripple effects on change.",
        warn_desc="Unique module fan-out is elevated for a single file.",
        recommendation="Group related dependencies behind a Facade or split orchestration across smaller domain modules.",
    )
    _check_pair(
        issues,
        features,
        issue_id="external_dependencies",
        title="External Dependency Bloat",
        category="Coupling",
        primary_metric="external_dependency_count",
        secondary_metric=None,
        high_desc="The file imports a large number of third-party packages directly, increasing coupling and vendor lock-in.",
        warn_desc="Third-party package import count is relatively high for a single module.",
        recommendation="Wrap external packages behind thin Adapter modules so domain code stays decoupled from vendor APIs.",
    )
    _check_pair(
        issues,
        features,
        issue_id="law_of_demeter",
        title="Law of Demeter Train Wrecks",
        category="Coupling",
        primary_metric="law_of_demeter_violations",
        secondary_metric=None,
        high_desc="Frequent deep property/call chains couple this module to internal object graphs of other modules.",
        warn_desc="Several chained property/method accesses reach past immediate collaborators.",
        recommendation="Follow Tell-Don't-Ask: expose explicit helper methods on the owning object instead of navigating internals.",
    )
    _check_pair(
        issues,
        features,
        issue_id="global_mutable_state",
        title="Global Mutable State",
        category="Coupling",
        primary_metric="global_mutable_state_count",
        secondary_metric=None,
        high_desc="Multiple module-level mutable variables or window/global mutations introduce hidden cross-module coupling.",
        warn_desc="Mutable module-level or global assignments detected; shared state hurts predictability and testing.",
        recommendation="Encapsulate mutable state inside explicit stores, React Context, or injected service instances.",
    )
    _check_pair(
        issues,
        features,
        issue_id="many_parameters",
        title="High Parameter Count",
        category="Coupling",
        primary_metric="avg_params_per_function",
        secondary_metric=None,
        high_desc="Functions accept many parameters on average, creating fragile and tightly coupled call signatures.",
        warn_desc="Average parameter count is elevated; call sites may be hard to read and maintain.",
        recommendation="Introduce a typed options/parameter object (or Builder) to simplify signatures.",
    )

    # ---- Cohesion & Duplication
    _check_pair(
        issues,
        features,
        issue_id="high_lcom",
        title="Low Class Cohesion (High LCOM)",
        category="Cohesion",
        primary_metric="max_lcom",
        secondary_metric=None,
        high_desc="Class methods form disconnected groups sharing few fields, strongly indicating split responsibilities.",
        warn_desc="Class cohesion metric is elevated; unrelated methods may be bundled together.",
        recommendation="Extract each disconnected method cluster into its own cohesive class or module.",
    )
    _check_pair(
        issues,
        features,
        issue_id="code_duplication",
        title="Repeated Code Blocks",
        category="Cohesion",
        primary_metric="duplicate_code_ratio",
        secondary_metric=None,
        high_desc="A substantial fraction of normalized lines appears in repeated blocks across the file.",
        warn_desc="Repeated code blocks detected, increasing the risk of divergent bug fixes.",
        recommendation="Extract duplicated logic into shared helper functions, hooks, or Template Method utilities.",
    )

    # ---- Complexity & Anti-Patterns
    _check_pair(
        issues,
        features,
        issue_id="high_cyclomatic_complexity",
        title="High Cyclomatic Complexity",
        category="Complexity",
        primary_metric="max_cyclomatic_complexity",
        secondary_metric="avg_cyclomatic_complexity",
        high_desc="At least one function has excessive branching paths, sharply increasing defect and test effort.",
        warn_desc="Some functions have elevated branching complexity and would benefit from decomposition.",
        recommendation="Use early returns, extract branch bodies into named helpers, or delegate variants to Strategy handlers.",
    )
    _check_pair(
        issues,
        features,
        issue_id="deep_nesting",
        title="Deep Nesting",
        category="Complexity",
        primary_metric="max_nesting_depth",
        secondary_metric="avg_nesting_depth",
        high_desc="Deeply nested control blocks obscure execution flow and edge cases.",
        warn_desc="Nested conditional or loop blocks could be flattened with guard clauses.",
        recommendation="Flatten pyramids with guard clauses, early returns, and extracted sub-functions.",
    )
    _check_pair(
        issues,
        features,
        issue_id="callback_hell",
        title="Deep Callback Nesting",
        category="Anti-Pattern",
        primary_metric="callback_nesting_depth",
        secondary_metric=None,
        high_desc="Deeply nested callbacks create rigid pyramid control flow and fragile error handling.",
        warn_desc="Nested callback depth is elevated; asynchronous flow is getting difficult to trace.",
        recommendation="Refactor nested callbacks into async/await functions, Promises, or named pipeline steps.",
    )
    _check_pair(
        issues,
        features,
        issue_id="architectural_antipatterns",
        title="Architectural Anti-Patterns",
        category="Anti-Pattern",
        primary_metric="antipattern_signal_count",
        secondary_metric=None,
        high_desc="Multiple smells detected (swallowed errors, nested ternaries, magic literals, TS `any`, or loop side effects).",
        warn_desc="Detected code smells such as swallowed catch blocks, magic numbers, nested ternaries, or loose `any` types.",
        recommendation="Handle errors explicitly, replace magic numbers with named constants, avoid `any`, and batch loop I/O.",
    )

    # Prioritize HIGH severity ahead of WARNING
    issues.sort(key=lambda item: 0 if item.severity == "high" else 1)

    if include_fallback and not issues:
        issues.append(
            IssueItem(
                id="holistic_architecture_risk",
                title="Holistic Structural Risk",
                category="Architecture",
                severity="warning",
                metric="design_pattern_signal_count",
                value=float(features.get("design_pattern_signal_count", 0.0)),
                threshold=1.0,
                description=(
                    "The combined profile of size, coupling, cohesion, complexity, and SOLID metrics "
                    "matches unstructured code even though no single heuristic crossed its hard limit."
                ),
                recommendation=(
                    "Review module responsibilities, inject collaborators via interfaces, and split "
                    "large functions or components into smaller cohesive units."
                ),
            )
        )

    return issues


def build_restructure_prompt(
    filename: str,
    issues: list[IssueItem],
    features: Mapping[str, float | int],
    *,
    language: str = "",
) -> str:
    """Build an agent-ready, language-idiomatic refactoring prompt referencing violated SOLID/SDA categories."""
    top_issues = issues[:6]
    categories = list(dict.fromkeys(issue.category for issue in top_issues))
    category_str = ", ".join(categories) if categories else "Architecture"

    bullet_lines = []
    for issue in top_issues:
        rec = f" Fix: {issue.recommendation}" if issue.recommendation else ""
        bullet_lines.append(
            f"- [{issue.category} / {issue.severity.upper()}] {issue.title} "
            f"({issue.metric}={issue.value}, threshold >= {issue.threshold}).{rec}"
        )

    lang_key = language.lower()
    idiom_hint = ""
    if "python" in lang_key:
        idiom_hint = "Use Python Protocol/ABC contracts, dataclasses, and injected collaborators."
    elif lang_key in ("c", "c/c++ header"):
        idiom_hint = "Use opaque structs, `static` module-private helpers, and function-pointer vtables instead of globals/giant switches."
    elif "c++" in lang_key:
        idiom_hint = "Use pure-virtual interfaces, RAII, and constructor dependency injection with smart pointers."
    elif "rust" in lang_key:
        idiom_hint = "Use focused traits, generic/dyn DI structs, explicit `Result` handling instead of `.unwrap()`/`todo!()`."
    elif lang_key == "go":
        idiom_hint = "Use small consumer-defined interfaces, `New*` constructors for DI, and clean package separation."
    elif lang_key in ("java", "c#", "php", "kotlin", "typescript", "tsx"):
        idiom_hint = "Use small role-specific interfaces, constructor dependency injection, and Strategy/Factory classes."

    pattern_hints = []
    if any(i.category == "OCP" for i in top_issues):
        pattern_hints.append("Strategy / dispatch table")
    if any(i.category == "DIP" for i in top_issues):
        pattern_hints.append("Dependency Injection / Factory")
    if any(i.category == "ISP" for i in top_issues):
        pattern_hints.append("Segregated role interfaces")
    if any(i.category == "SoC" for i in top_issues):
        pattern_hints.append("Layered Repository + Service separation")
    if any(i.id == "component_state_sprawl" for i in top_issues):
        pattern_hints.append("Child component decomposition + custom hooks")
    if any(i.category == "Coupling" for i in top_issues):
        pattern_hints.append("Facade / Adapter wrappers")
    if not pattern_hints:
        pattern_hints.append("Cohesive modular decomposition with clear single responsibilities")

    loc = features.get("loc", 0)
    lang_label = f" ({language}, {loc} NLOC)" if language else f" ({loc} NLOC)"
    guidelines = [
        f"- Apply appropriate design patterns where helpful: {', '.join(pattern_hints)}.",
    ]
    if idiom_hint:
        guidelines.append(f"- Language idiom: {idiom_hint}")
    guidelines.extend([
        "- Preserve existing public behavior and interfaces where callers depend on them.",
        "- Split oversized classes, functions, or components into focused, cohesive modules.",
    ])

    return (
        f"Refactor `{filename}`{lang_label} to resolve these CodeStruct SDA/SOLID flags "
        f"({category_str}):\n"
        + "\n".join(bullet_lines)
        + "\n\nGuidelines:\n"
        + "\n".join(guidelines)
    )
