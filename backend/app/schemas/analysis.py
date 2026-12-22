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
    flag_threshold: float | None = Field(
        default=None,
        ge=0.10,
        le=0.95,
        description="Minimum Unstructured probability (0.10-0.95) required to raise a restructure flag.",
    )


class Probabilities(BaseModel):
    structured: float
    unstructured: float


class IssueItem(BaseModel):
    id: str
    title: str
    category: str = "Structure"
    severity: Literal["warning", "high"]
    metric: str
    value: float
    threshold: float
    description: str
    recommendation: str = ""


class AnalyzeResponse(BaseModel):
    success: bool
    filename: str
    extension: str
    language: str = "Unknown"
    prediction: Literal[0, 1]
    classification: Literal["Structured", "Unstructured"]
    flagged: bool
    flag_threshold: float = 0.60
    model: str
    model_display_name: str
    probabilities: Probabilities
    probability_note: str
    features: dict[str, float | int]
    issues: list[IssueItem]
    restructure_prompt: str | None = None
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
    default_flag_threshold: float = 0.60
    supported_languages: list[str] = Field(default_factory=list)
    supported_extensions: list[str] = Field(default_factory=list)
    limitation_note: str | None
    models: list[ModelInfo]


class HealthResponse(BaseModel):
    status: Literal["ok", "degraded"]
    models_loaded: int
    available_models: list[str]
    primary_model: str | None
    model_version: str | None = None
