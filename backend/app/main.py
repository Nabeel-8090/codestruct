"""FastAPI application entry point for CodeStruct with production security headers and logging."""

from __future__ import annotations

import logging
import sys
import time
from contextlib import asynccontextmanager
from pathlib import Path

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

ROOT_DIR = Path(__file__).resolve().parents[2]
if str(ROOT_DIR) not in sys.path:
    sys.path.insert(0, str(ROOT_DIR))

from backend.app.api.routes import router as api_router  # noqa: E402
from backend.app.core.config import CORS_ORIGINS  # noqa: E402
from backend.app.services.model_service import model_registry  # noqa: E402

logger = logging.getLogger("codestruct.api")


@asynccontextmanager
async def lifespan(_app: FastAPI):
    model_registry.load()
    logger.info(
        "CodeStruct API ready | version=%s models=%s primary=%s",
        model_registry.metadata.get("model_version"),
        model_registry.available_model_names(),
        model_registry.primary_model(),
    )
    yield


app = FastAPI(
    title="CodeStruct API",
    description="Universal multi-language SDA/SOLID static metric extraction and ML classification API (45+ languages).",
    version="4.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=CORS_ORIGINS,
    allow_credentials=False,
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_headers=["*"],
)


@app.middleware("http")
async def security_and_timing_headers(request: Request, call_next):
    start = time.perf_counter()
    response = await call_next(request)
    elapsed_ms = (time.perf_counter() - start) * 1000.0
    response.headers["X-Content-Type-Options"] = "nosniff"
    response.headers["X-Frame-Options"] = "DENY"
    response.headers["Referrer-Policy"] = "no-referrer"
    response.headers["X-Response-Time-Ms"] = f"{elapsed_ms:.1f}"
    return response


@app.exception_handler(Exception)
async def unhandled_exception_handler(request: Request, exc: Exception) -> JSONResponse:
    logger.exception("Unhandled error on %s %s: %s", request.method, request.url.path, type(exc).__name__)
    return JSONResponse(
        status_code=500,
        content={"detail": "An unexpected internal error occurred while processing the request."},
    )


app.include_router(api_router)
