"""Transparent, configurable metric-based structural issue analyzer."""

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
    primary_metric: str,
    secondary_metric: str | None,
    high_desc: str,
    warn_desc: str,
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
                severity="high",
                metric=metric,
                value=round(val, 3),
                threshold=thresh,
                description=high_desc,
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
                severity="warning",
                metric=metric,
                value=round(val, 3),
                threshold=thresh,
                description=warn_desc,
            )
        )


def analyze_potential_issues(features: Mapping[str, float | int]) -> list[IssueItem]:
    """Identify potential structural concerns using documented heuristic thresholds."""
    issues: list[IssueItem] = []

    _check_pair(
        issues,
        features,
        issue_id="high_cyclomatic_complexity",
        title="High Cyclomatic Complexity",
        primary_metric="max_cyclomatic_complexity",
        secondary_metric="avg_cyclomatic_complexity",
        high_desc="At least one function has many branching paths, which increases test and maintenance effort.",
        warn_desc="Some functions contain elevated branching complexity and may benefit from decomposition.",
    )

    _check_pair(
        issues,
        features,
        issue_id="excessive_function_length",
        title="Long Functions",
        primary_metric="max_function_length",
        secondary_metric="avg_function_length",
        high_desc="Large function bodies combine multiple responsibilities and are harder to follow safely.",
        warn_desc="Function lengths are above typical small-unit guidelines; extracting helpers could help.",
    )

    _check_pair(
        issues,
        features,
        issue_id="deep_nesting",
        title="Deep Nesting",
        primary_metric="max_nesting_depth",
        secondary_metric="avg_nesting_depth",
        high_desc="Deeply nested control blocks make execution flow difficult to trace and verify.",
        warn_desc="Nested conditional or loop blocks could be flattened with early returns.",
    )

    _check_pair(
        issues,
        features,
        issue_id="many_parameters",
        title="High Parameter Count",
        primary_metric="avg_params_per_function",
        secondary_metric=None,
        high_desc="Functions accept many parameters on average, suggesting tightly coupled call signatures.",
        warn_desc="Average parameter count is elevated; grouping related parameters into option objects may clarify APIs.",
    )

    _check_pair(
        issues,
        features,
        issue_id="high_lcom",
        title="Low Class Cohesion (High LCOM)",
        primary_metric="max_lcom",
        secondary_metric=None,
        high_desc="Class methods form disconnected groups that share few fields, indicating split responsibilities.",
        warn_desc="Class cohesion metric is elevated; consider separating unrelated methods into focused classes.",
    )

    _check_pair(
        issues,
        features,
        issue_id="code_duplication",
        title="Repeated Code Blocks",
        primary_metric="duplicate_code_ratio",
        secondary_metric=None,
        high_desc="A notable share of normalized lines appears in repeated blocks across the file.",
        warn_desc="Repeated code blocks detected; extracting shared utilities could reduce duplication.",
    )

    _check_pair(
        issues,
        features,
        issue_id="external_dependencies",
        title="Many External Dependencies",
        primary_metric="external_dependency_count",
        secondary_metric=None,
        high_desc="The file imports a large number of external packages, increasing coupling and surface area.",
        warn_desc="External package import count is relatively high for a single module.",
    )

    return issues
