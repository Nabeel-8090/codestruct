"""FastAPI application entry point for CodeStruct."""

from __future__ import annotations

import sys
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


@asynccontextmanager
async def lifespan(_app: FastAPI):
    model_registry.load()
    yield


app = FastAPI(
    title="CodeStruct API",
    description="Universal multi-language SDA/SOLID static metric extraction and ML classification API (45+ languages).",
    version="3.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=CORS_ORIGINS,
    allow_credentials=False,
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_headers=["*"],
)


@app.exception_handler(Exception)
async def unhandled_exception_handler(_request: Request, _exc: Exception) -> JSONResponse:
    return JSONResponse(
        status_code=500,
        content={"detail": "An unexpected internal error occurred while processing the request."},
    )


app.include_router(api_router)
