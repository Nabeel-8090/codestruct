"""End-to-end API tests for CodeStruct FastAPI backend."""

from __future__ import annotations

import sys
from pathlib import Path

import pytest
from fastapi.testclient import TestClient

ROOT_DIR = Path(__file__).resolve().parents[2]
if str(ROOT_DIR) not in sys.path:
    sys.path.insert(0, str(ROOT_DIR))

from backend.app.main import app  # noqa: E402
from feature_extraction import FEATURE_COLUMNS  # noqa: E402

SAMPLES_DIR = ROOT_DIR / "feature_extraction" / "code_samples"


@pytest.fixture(scope="module")
def client():
    with TestClient(app) as test_client:
        yield test_client


def test_health_endpoint(client: TestClient) -> None:
    res = client.get("/api/health")
    assert res.status_code == 200
    body = res.json()
    assert body["status"] == "ok"
    assert body["models_loaded"] == 3
    assert set(body["available_models"]) == {
        "decision_tree",
        "random_forest",
        "logistic_regression",
    }
    assert body["primary_model"] in body["available_models"]


def test_models_endpoint(client: TestClient) -> None:
    res = client.get("/api/models")
    assert res.status_code == 200
    body = res.json()
    assert body["feature_columns"] == FEATURE_COLUMNS
    assert len(body["models"]) == 3
    assert sum(1 for m in body["models"] if m["is_primary"]) == 1
    assert all(m["available"] for m in body["models"])


@pytest.mark.parametrize(
    "sample_filename",
    [
        "sample_001_structured.js",
        "sample_026_structured.jsx",
        "sample_051_structured.ts",
        "sample_076_structured.tsx",
    ],
)
def test_upload_supported_extensions(client: TestClient, sample_filename: str) -> None:
    sample_path = SAMPLES_DIR / sample_filename
    assert sample_path.exists()
    with sample_path.open("rb") as fh:
        res = client.post(
            "/api/analyze",
            files={"file": (sample_filename, fh, "text/plain")},
            data={"model": "random_forest"},
        )
    assert res.status_code == 200
    body = res.json()
    assert body["success"] is True
    assert body["filename"] == sample_filename
    assert body["prediction"] in (0, 1)
    assert body["classification"] in ("Structured", "Unstructured")
    assert list(body["features"].keys()) == FEATURE_COLUMNS
    total_prob = body["probabilities"]["structured"] + body["probabilities"]["unstructured"]
    assert abs(total_prob - 1.0) < 1e-3


@pytest.mark.parametrize("model_name", ["decision_tree", "random_forest", "logistic_regression"])
def test_paste_code_all_models(client: TestClient, model_name: str) -> None:
    ts_code = """
export interface LineItem {
  sku: string;
  price: number;
  qty: number;
}

export function calculateSubtotal(items: LineItem[]): number {
  return items.reduce((sum, item) => sum + item.price * item.qty, 0);
}
"""
    res = client.post(
        "/api/analyze",
        json={"code": ts_code, "filename": "cart.ts", "model": model_name},
    )
    assert res.status_code == 200
    body = res.json()
    assert body["model"] == model_name
    assert body["extension"] == ".ts"
    assert list(body["features"].keys()) == FEATURE_COLUMNS


def test_paste_js_unstructured_triggers_issue_indicators(client: TestClient) -> None:
    complex_js = """
function processEverything(a, b, c, d, e, f) {
  if (a) {
    if (b) {
      if (c) {
        if (d) {
          if (e) {
            return f ? a + b : c + d;
          }
        }
      }
    }
  }
  for (let i = 0; i < 10; i++) {
    if (i % 2 === 0 && a > 1 && b > 2 && c > 3 && d > 4 && e > 5) {
      return i;
    }
  }
  return 0;
}
"""
    res = client.post(
        "/api/analyze",
        json={"code": complex_js, "filename": "processor.js", "model": "random_forest"},
    )
    assert res.status_code == 200
    body = res.json()
    assert len(body["issues"]) >= 1


def test_error_cases(client: TestClient) -> None:
    bad_ext = client.post(
        "/api/analyze",
        json={"code": "print('hello')", "filename": "script.py"},
    )
    assert bad_ext.status_code == 400

    empty_code = client.post(
        "/api/analyze",
        json={"code": "   \n  ", "filename": "empty.js"},
    )
    assert empty_code.status_code == 400

    bad_model = client.post(
        "/api/analyze",
        json={"code": "const x = 1;", "filename": "app.js", "model": "xgboost"},
    )
    assert bad_model.status_code == 400

    invalid_syntax = client.post(
        "/api/analyze",
        json={"code": "def add(a, b):\n    return a + b\n", "model": "random_forest"},
    )
    assert invalid_syntax.status_code == 422


@pytest.mark.parametrize(
    ("code", "expected_ext"),
    [
        ("export function add(a, b) { return a + b; }", ".js"),
        ("export function Btn({ label }) { return <button>{label}</button>; }", ".jsx"),
        ("export function add(a: number, b: number): number { return a + b; }", ".ts"),
        ("export function Btn({ label }: { label: string }) { return <button>{label}</button>; }", ".tsx"),
    ],
)
def test_paste_auto_detects_extension(client: TestClient, code: str, expected_ext: str) -> None:
    res = client.post(
        "/api/analyze",
        json={"code": code, "model": "random_forest"},
    )
    assert res.status_code == 200
    body = res.json()
    assert body["extension"] == expected_ext
    assert body["filename"] == f"pasted_code{expected_ext}"
    assert list(body["features"].keys()) == FEATURE_COLUMNS
