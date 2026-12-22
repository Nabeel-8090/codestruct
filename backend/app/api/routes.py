"""REST API endpoints for universal multi-language CodeStruct analysis."""

from __future__ import annotations

import hashlib
import json
import math
import threading
from collections import OrderedDict
from pathlib import Path

from fastapi import APIRouter, HTTPException, Request, status
from pydantic import ValidationError

from backend.app.core.config import (
    ALLOWED_EXTENSIONS,
    DEFAULT_FLAG_THRESHOLD,
    MAX_CODE_BYTES,
    MAX_FLAG_THRESHOLD,
    MIN_FLAG_THRESHOLD,
    REJECTED_EXTENSIONS,
)
from backend.app.schemas.analysis import (
    AnalyzeCodeRequest,
    AnalyzeResponse,
    HealthResponse,
    IssueItem,
    ModelInfo,
    ModelsResponse,
    Probabilities,
)
from backend.app.services.issue_analyzer import analyze_potential_issues, build_restructure_prompt
from backend.app.services.model_service import ModelNotReadyError, UnknownModelError, model_registry
from feature_extraction import (
    LANGUAGE_REGISTRY,
    detect_extension,
    extract_features_from_source,
    get_language_name,
    is_code_extension,
)

router = APIRouter(prefix="/api", tags=["codestruct"])

PROBABILITY_NOTE = (
    "Calibrated model-estimated class probabilities derived from 30 static SDA/SOLID features; "
    "these reflect empirical score distribution rather than absolute guarantees."
)

_CACHE_MAX_SIZE = 256
_RESPONSE_CACHE: OrderedDict[tuple[str, str, str, float, str], AnalyzeResponse] = OrderedDict()
_CACHE_LOCK = threading.Lock()


def _cache_get(key: tuple[str, str, str, float, str]) -> AnalyzeResponse | None:
    with _CACHE_LOCK:
        hit = _RESPONSE_CACHE.get(key)
        if hit is not None:
            _RESPONSE_CACHE.move_to_end(key)
        return hit


def _cache_put(key: tuple[str, str, str, float, str], value: AnalyzeResponse) -> None:
    with _CACHE_LOCK:
        _RESPONSE_CACHE[key] = value
        _RESPONSE_CACHE.move_to_end(key)
        while len(_RESPONSE_CACHE) > _CACHE_MAX_SIZE:
            _RESPONSE_CACHE.popitem(last=False)


def _validate_extension(filename: str) -> str:
    clean_name = Path(filename or "").name.strip()
    if not clean_name:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="A filename with a source code extension (e.g. .py, .c, .js, .ts, .java, .go, .rs) is required.",
        )
    ext = Path(clean_name).suffix.lower()
    if not ext or not is_code_extension(clean_name) or ext in REJECTED_EXTENSIONS:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"File extension '{ext or 'none'}' is a non-code binary or data file and cannot be analyzed.",
        )
    return ext


def _build_unstructured_summary(
    model_display_name: str,
    issues: list[IssueItem],
    language: str,
) -> str:
    categories = list(dict.fromkeys(issue.category for issue in issues))
    cat_label = ", ".join(categories[:4])
    if cat_label:
        return (
            f"Restructure recommended by {model_display_name} ({language}): {len(issues)} SDA/SOLID "
            f"indicator(s) flagged across {cat_label}."
        )
    return (
        f"Restructure recommended by {model_display_name} ({language}) with {len(issues)} "
        "structural indicator(s) highlighted below."
    )


def _parse_flag_threshold(raw: object) -> float | None:
    if raw is None or raw == "":
        return None
    try:
        value = float(str(raw).strip())
    except ValueError as exc:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_CONTENT,
            detail="flag_threshold must be a numeric value between 0.10 and 0.95.",
        ) from exc
    if not math.isfinite(value) or value < MIN_FLAG_THRESHOLD or value > MAX_FLAG_THRESHOLD:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_CONTENT,
            detail=f"flag_threshold must be between {MIN_FLAG_THRESHOLD:.2f} and {MAX_FLAG_THRESHOLD:.2f}.",
        )
    return value


def _run_analysis(
    source: str,
    filename: str | None,
    requested_model: str | None,
    flag_threshold: float | None = None,
) -> AnalyzeResponse:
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
                status_code=status.HTTP_422_UNPROCESSABLE_CONTENT,
                detail=str(exc),
            ) from exc
        display_filename = f"pasted_code{ext}"

    language = get_language_name(ext)
    effective_model = (requested_model or model_registry.primary_model() or "").strip()
    effective_thresh = round(float(flag_threshold if flag_threshold is not None else DEFAULT_FLAG_THRESHOLD), 3)
    model_ver = str(model_registry.metadata.get("model_version") or "unknown")
    cache_key = (
        hashlib.sha256(source.encode("utf-8", errors="replace")).hexdigest(),
        ext,
        effective_model,
        effective_thresh,
        model_ver,
    )
    cached = _cache_get(cache_key)
    if cached is not None:
        return cached.model_copy(update={"filename": display_filename})

    try:
        features = extract_features_from_source(source, ext)
    except ValueError as exc:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(exc)) from exc
    except Exception as exc:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_CONTENT,
            detail="Unable to parse and extract metrics from the submitted source code.",
        ) from exc

    try:
        prediction_result = model_registry.predict(
            features,
            requested_model=requested_model,
            flag_threshold=flag_threshold,
        )
    except ModelNotReadyError as exc:
        raise HTTPException(status_code=status.HTTP_503_SERVICE_UNAVAILABLE, detail=str(exc)) from exc
    except UnknownModelError as exc:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(exc)) from exc

    # Silent-when-accurate contract:
    # Return zero flags, empty issues, no refactor prompt, and empty summary for Structured code (prediction == 1).
    is_flagged = prediction_result["prediction"] == 0
    if is_flagged:
        issues = analyze_potential_issues(features, include_fallback=True)
        restructure_prompt = build_restructure_prompt(
            display_filename, issues, features, language=language
        )
        summary = _build_unstructured_summary(
            prediction_result["model_display_name"], issues, language
        )
    else:
        issues = []
        restructure_prompt = None
        summary = ""

    response = AnalyzeResponse(
        success=True,
        filename=display_filename,
        extension=ext,
        language=language,
        prediction=prediction_result["prediction"],
        classification=prediction_result["classification"],
        flagged=is_flagged,
        flag_threshold=prediction_result["flag_threshold"],
        model=prediction_result["model"],
        model_display_name=prediction_result["model_display_name"],
        probabilities=Probabilities(**prediction_result["probabilities"]),
        probability_note=PROBABILITY_NOTE,
        features=features,
        issues=issues,
        restructure_prompt=restructure_prompt,
        summary=summary,
    )
    _cache_put(cache_key, response)
    return response


@router.get("/health", response_model=HealthResponse)
def health_check() -> HealthResponse:
    available = model_registry.available_model_names()
    return HealthResponse(
        status="ok" if available else "degraded",
        models_loaded=len(available),
        available_models=available,
        primary_model=model_registry.primary_model(),
        model_version=model_registry.metadata.get("model_version"),
    )


@router.get("/models", response_model=ModelsResponse)
def list_models() -> ModelsResponse:
    items = [ModelInfo(**item) for item in model_registry.list_models()]
    supported_langs = sorted({meta["name"] for meta in LANGUAGE_REGISTRY.values()})
    return ModelsResponse(
        primary_model=model_registry.primary_model(),
        model_version=model_registry.metadata.get("model_version"),
        feature_columns=model_registry.feature_columns(),
        default_flag_threshold=DEFAULT_FLAG_THRESHOLD,
        supported_languages=supported_langs,
        supported_extensions=sorted(ALLOWED_EXTENSIONS),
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
        threshold_val = _parse_flag_threshold(form.get("flag_threshold"))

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
        return _run_analysis(
            source=source,
            filename=filename,
            requested_model=model_str,
            flag_threshold=threshold_val,
        )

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
            status_code=status.HTTP_422_UNPROCESSABLE_CONTENT,
            detail=exc.errors()[0].get("msg", "Invalid request fields.") if exc.errors() else "Invalid request.",
        ) from exc

    return _run_analysis(
        source=payload.code,
        filename=payload.filename,
        requested_model=payload.model,
        flag_threshold=payload.flag_threshold,
    )
