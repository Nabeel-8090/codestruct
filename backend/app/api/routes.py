"""REST API endpoints for CodeStruct."""

from __future__ import annotations

import json
from pathlib import Path

from fastapi import APIRouter, HTTPException, Request, status
from pydantic import ValidationError

from backend.app.core.config import ALLOWED_EXTENSIONS, MAX_CODE_BYTES
from backend.app.schemas.analysis import (
    AnalyzeCodeRequest,
    AnalyzeResponse,
    HealthResponse,
    ModelInfo,
    ModelsResponse,
    Probabilities,
)
from backend.app.services.issue_analyzer import analyze_potential_issues
from backend.app.services.model_service import ModelNotReadyError, UnknownModelError, model_registry
from feature_extraction import detect_extension, extract_features_from_source

router = APIRouter(prefix="/api", tags=["codestruct"])

PROBABILITY_NOTE = (
    "Model-estimated class probabilities derived from training features; "
    "these reflect model score distribution rather than calibrated guarantees of correctness."
)


def _validate_extension(filename: str) -> str:
    clean_name = Path(filename or "").name.strip()
    if not clean_name:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="A filename with a supported extension (.js, .jsx, .ts, .tsx) is required.",
        )
    ext = Path(clean_name).suffix.lower()
    if ext not in ALLOWED_EXTENSIONS:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Unsupported file extension '{ext or 'none'}'. Supported extensions: .js, .jsx, .ts, .tsx.",
        )
    return ext


def _build_summary(classification: str, issues_count: int, model_display_name: str) -> str:
    if classification == "Structured":
        if issues_count == 0:
            return (
                f"Classified as Structured by {model_display_name}. "
                "No metric threshold warnings were flagged."
            )
        return (
            f"Classified as Structured by {model_display_name}, though {issues_count} "
            "structural threshold indicator(s) were flagged for review."
        )
    if issues_count == 0:
        return (
            f"Classified as Unstructured by {model_display_name}. "
            "Consider reviewing modularity and function cohesion."
        )
    return (
        f"Classified as Unstructured by {model_display_name} with {issues_count} "
        "structural threshold indicator(s) highlighted below."
    )


def _run_analysis(source: str, filename: str | None, requested_model: str | None) -> AnalyzeResponse:
    byte_size = len(source.encode("utf-8", errors="replace"))
    if byte_size > MAX_CODE_BYTES:
        raise HTTPException(
            status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
            detail=f"Input exceeds maximum allowed size of {MAX_CODE_BYTES // 1024} KB.",
        )
    if not source.strip():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Submitted source code is empty.",
        )

    clean_name = Path(filename).name.strip() if filename else ""
    if clean_name:
        ext = _validate_extension(clean_name)
        display_filename = clean_name
    else:
        try:
            ext = detect_extension(source)
        except ValueError as exc:
            raise HTTPException(
                status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
                detail=str(exc),
            ) from exc
        display_filename = f"pasted_code{ext}"

    try:
        features = extract_features_from_source(source, ext)
    except ValueError as exc:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(exc)) from exc
    except Exception as exc:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="Unable to parse and extract metrics from the submitted source code.",
        ) from exc

    try:
        prediction_result = model_registry.predict(features, requested_model=requested_model)
    except ModelNotReadyError as exc:
        raise HTTPException(status_code=status.HTTP_503_SERVICE_UNAVAILABLE, detail=str(exc)) from exc
    except UnknownModelError as exc:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(exc)) from exc

    issues = analyze_potential_issues(features)
    summary = _build_summary(
        prediction_result["classification"],
        len(issues),
        prediction_result["model_display_name"],
    )

    return AnalyzeResponse(
        success=True,
        filename=display_filename,
        extension=ext,
        prediction=prediction_result["prediction"],
        classification=prediction_result["classification"],
        model=prediction_result["model"],
        model_display_name=prediction_result["model_display_name"],
        probabilities=Probabilities(**prediction_result["probabilities"]),
        probability_note=PROBABILITY_NOTE,
        features=features,
        issues=issues,
        summary=summary,
    )


@router.get("/health", response_model=HealthResponse)
def health_check() -> HealthResponse:
    available = model_registry.available_model_names()
    return HealthResponse(
        status="ok" if available else "degraded",
        models_loaded=len(available),
        available_models=available,
        primary_model=model_registry.primary_model(),
    )


@router.get("/models", response_model=ModelsResponse)
def list_models() -> ModelsResponse:
    items = [ModelInfo(**item) for item in model_registry.list_models()]
    return ModelsResponse(
        primary_model=model_registry.primary_model(),
        model_version=model_registry.metadata.get("model_version"),
        feature_columns=model_registry.feature_columns(),
        limitation_note=model_registry.metadata.get("limitation_note"),
        models=items,
    )


@router.post("/analyze", response_model=AnalyzeResponse)
async def analyze_code(request: Request) -> AnalyzeResponse:
    """Analyze either pasted JSON source code or a multipart uploaded file."""
    content_type = (request.headers.get("content-type") or "").lower()

    if "multipart/form-data" in content_type:
        form = await request.form()
        uploaded = form.get("file")
        requested_model = form.get("model")
        model_str = str(requested_model) if isinstance(requested_model, str) else None

        if uploaded is None or not hasattr(uploaded, "read"):
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="No file was provided in the multipart upload.",
            )

        raw_bytes = await uploaded.read()
        if len(raw_bytes) > MAX_CODE_BYTES:
            raise HTTPException(
                status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
                detail=f"Uploaded file exceeds maximum allowed size of {MAX_CODE_BYTES // 1024} KB.",
            )
        try:
            source = raw_bytes.decode("utf-8")
        except UnicodeDecodeError as exc:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Uploaded file must be valid UTF-8 encoded text.",
            ) from exc

        filename = getattr(uploaded, "filename", "") or ""
        return _run_analysis(source=source, filename=filename, requested_model=model_str)

    try:
        raw_body = await request.body()
        if len(raw_body) > MAX_CODE_BYTES + 16384:
            raise HTTPException(
                status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
                detail=f"Request payload exceeds maximum allowed size of {MAX_CODE_BYTES // 1024} KB.",
            )
        payload_data = json.loads(raw_body.decode("utf-8"))
        payload = AnalyzeCodeRequest.model_validate(payload_data)
    except HTTPException:
        raise
    except (UnicodeDecodeError, json.JSONDecodeError) as exc:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid JSON request body.",
        ) from exc
    except ValidationError as exc:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail=exc.errors()[0].get("msg", "Invalid request fields.") if exc.errors() else "Invalid request.",
        ) from exc

    return _run_analysis(
        source=payload.code,
        filename=payload.filename,
        requested_model=payload.model,
    )
