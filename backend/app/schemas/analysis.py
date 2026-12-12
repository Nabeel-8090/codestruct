"""Pydantic schemas for CodeStruct API requests and responses."""

from __future__ import annotations

from typing import Any, Literal

from pydantic import BaseModel, Field


class AnalyzeCodeRequest(BaseModel):
    code: str = Field(..., description="Source code text to analyze.")
    filename: str | None = Field(
        default=None,
        description="Optional filename (.js, .jsx, .ts, .tsx); auto-detected when omitted.",
    )
    model: str | None = Field(
        default=None,
        description="Optional model identifier (defaults to validated primary model).",
    )


class Probabilities(BaseModel):
    structured: float
    unstructured: float


class IssueItem(BaseModel):
    id: str
    title: str
    severity: Literal["warning", "high"]
    metric: str
    value: float
    threshold: float
    description: str


class AnalyzeResponse(BaseModel):
    success: bool
    filename: str
    extension: str
    prediction: Literal[0, 1]
    classification: Literal["Structured", "Unstructured"]
    model: str
    model_display_name: str
    probabilities: Probabilities
    probability_note: str
    features: dict[str, float | int]
    issues: list[IssueItem]
    summary: str


class ModelInfo(BaseModel):
    name: str
    display_name: str
    role: str
    is_primary: bool
    available: bool
    validation_metrics: dict[str, Any]


class ModelsResponse(BaseModel):
    primary_model: str | None
    model_version: str | None
    feature_columns: list[str]
    limitation_note: str | None
    models: list[ModelInfo]


class HealthResponse(BaseModel):
    status: Literal["ok", "degraded"]
    models_loaded: int
    available_models: list[str]
    primary_model: str | None
