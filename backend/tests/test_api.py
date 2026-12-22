"""End-to-end API, multi-language extraction, silent-when-clean contract, and IDE hook tests."""

from __future__ import annotations

import importlib.util
import sys
from pathlib import Path

import pytest
from fastapi.testclient import TestClient

ROOT_DIR = Path(__file__).resolve().parents[2]
if str(ROOT_DIR) not in sys.path:
    sys.path.insert(0, str(ROOT_DIR))

from backend.app.main import app  # noqa: E402
from feature_extraction import FEATURE_COLUMNS, extract_features_from_source  # noqa: E402

BENCH_DIR = ROOT_DIR / "testing" / "real_world_benchmark"
HOOK_PATH = ROOT_DIR / ".agents" / "hooks" / "codestruct_check.py"


@pytest.fixture(scope="module")
def client():
    with TestClient(app) as test_client:
        yield test_client


def _load_hook_module():
    spec = importlib.util.spec_from_file_location("codestruct_check", HOOK_PATH)
    assert spec is not None and spec.loader is not None
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


def test_health_endpoint(client: TestClient) -> None:
    res = client.get("/api/health")
    assert res.status_code == 200
    body = res.json()
    assert body["status"] == "ok"
    assert body["models_loaded"] == 3
    assert body["primary_model"] in body["available_models"]


def test_models_endpoint(client: TestClient) -> None:
    res = client.get("/api/models")
    assert res.status_code == 200
    body = res.json()
    assert len(FEATURE_COLUMNS) == 30
    assert body["feature_columns"] == FEATURE_COLUMNS
    assert body["default_flag_threshold"] == 0.60
    assert len(body["supported_extensions"]) >= 40
    assert len(body["supported_languages"]) >= 25
    assert len(body["models"]) == 3
    assert sum(1 for m in body["models"] if m["is_primary"]) == 1


@pytest.mark.parametrize(
    ("filename", "source"),
    [
        ("mod.py", "from typing import Protocol\nclass P(Protocol):\n    def run(self, x: int) -> int: ...\n"),
        ("mod.c", "#include <stdio.h>\nstatic int h(int x) { return x; }\nint f(int x) { return h(x); }\n"),
        ("mod.cpp", "class Svc { public: int run(int x) { return x + 1; } };\n"),
        ("Mod.java", "public class Mod { public int run(int x) { return x + 1; } }\n"),
        ("mod.go", "package mod\nfunc Add(a, b int) int { return a + b }\n"),
        ("mod.rs", "pub fn add(a: i32, b: i32) -> i32 { a + b }\n"),
        ("Mod.cs", "using System;\npublic class Mod { public int Add(int a, int b) => a + b; }\n"),
        ("mod.php", "<?php\nfunction add($a, $b) { return $a + $b; }\n"),
        ("mod.rb", "def add(a, b)\n  a + b\nend\n"),
        ("mod.js", "export function add(a, b) { return a + b; }\n"),
        ("mod.ts", "export function add(a: number, b: number): number { return a + b; }\n"),
        ("mod.jsx", "export function Badge({ label }) { return <span>{label}</span>; }\n"),
        ("mod.tsx", "export function Badge({ label }: { label: string }) { return <span>{label}</span>; }\n"),
        ("mod.dart", "int add(int a, int b) { if (a > 0) return a + b; return b; }\n"),
        ("mod.lua", "function add(a, b)\n  if a > 0 then return a + b end\n  return b\nend\n"),
    ],
)
def test_feature_extractor_all_languages(filename: str, source: str) -> None:
    feats = extract_features_from_source(source, filename)
    assert list(feats.keys()) == FEATURE_COLUMNS
    assert len(feats) == 30
    assert feats["loc"] >= 1


@pytest.mark.parametrize(
    ("code", "expected_ext"),
    [
        ("def add(a, b):\n    return a + b\n", ".py"),
        ("#include <stdio.h>\nint main() { return 0; }\n", ".c"),
        ("#include <iostream>\nint main() { std::cout << 1; }\n", ".cpp"),
        ("public class Demo { public int add(int a, int b) { return a + b; } }\n", ".java"),
        ("package main\nfunc add(a, b int) int { return a + b }\n", ".go"),
        ("pub fn add(a: i32, b: i32) -> i32 { a + b }\n", ".rs"),
        ("<?php\nfunction add($a, $b) { return $a + $b; }\n", ".php"),
        ("export function add(a, b) { return a + b; }", ".js"),
        ("export function add(a: number, b: number): number { return a + b; }", ".ts"),
        ("export function Btn({ label }: { label: string }) { return <button>{label}</button>; }", ".tsx"),
    ],
)
def test_paste_auto_detects_multiple_languages(client: TestClient, code: str, expected_ext: str) -> None:
    res = client.post("/api/analyze", json={"code": code})
    assert res.status_code == 200
    body = res.json()
    assert body["extension"] == expected_ext
    assert body["language"]
    assert list(body["features"].keys()) == FEATURE_COLUMNS


@pytest.mark.parametrize(
    "rel_path",
    [
        "structured/payment_strategy.py",
        "structured/ring_buffer.c",
        "structured/NotificationService.java",
        "structured/user_handler.go",
        "structured/pricing_engine.ts",
    ],
)
def test_structured_code_returns_no_flags(client: TestClient, rel_path: str) -> None:
    fp = BENCH_DIR / rel_path
    res = client.post("/api/analyze", json={"code": fp.read_text(encoding="utf-8"), "filename": fp.name})
    assert res.status_code == 200
    body = res.json()
    assert body["prediction"] == 1, f"Expected Structured for {fp.name}, got {body}"
    assert body["flagged"] is False
    assert body["issues"] == []
    assert body["restructure_prompt"] is None
    assert body["summary"] == ""


@pytest.mark.parametrize(
    "rel_path",
    [
        "unstructured/legacy_checkout_monolith.py",
        "unstructured/god_order_manager.c",
        "unstructured/GodUserController.java",
        "unstructured/spaghetti_dashboard.tsx",
    ],
)
def test_unstructured_code_returns_flag_and_prompt(client: TestClient, rel_path: str) -> None:
    fp = BENCH_DIR / rel_path
    res = client.post("/api/analyze", json={"code": fp.read_text(encoding="utf-8"), "filename": fp.name})
    assert res.status_code == 200
    body = res.json()
    assert body["prediction"] == 0, f"Expected Unstructured for {fp.name}, got {body}"
    assert body["flagged"] is True
    assert len(body["issues"]) >= 1
    assert isinstance(body["restructure_prompt"], str) and len(body["restructure_prompt"]) > 20


def test_flag_threshold_controls_flagging_behavior(client: TestClient) -> None:
    demo_path = ROOT_DIR / "testing" / "CreativeDashboard.tsx"
    demo_code = demo_path.read_text(encoding="utf-8")

    # At default 0.60 threshold, borderline ~0.578 CreativeDashboard.tsx stays unflagged
    res_default = client.post(
        "/api/analyze",
        json={"code": demo_code, "filename": "CreativeDashboard.tsx", "model": "random_forest"},
    )
    assert res_default.status_code == 200
    body_default = res_default.json()
    assert body_default["flag_threshold"] == 0.60
    assert body_default["prediction"] == 1
    assert body_default["flagged"] is False
    assert body_default["issues"] == []
    assert body_default["restructure_prompt"] is None

    # At strict 0.50 threshold, the same file gets flagged
    res_strict = client.post(
        "/api/analyze",
        json={
            "code": demo_code,
            "filename": "CreativeDashboard.tsx",
            "model": "random_forest",
            "flag_threshold": 0.50,
        },
    )
    assert res_strict.status_code == 200
    body_strict = res_strict.json()
    assert body_strict["flag_threshold"] == 0.50
    assert body_strict["prediction"] == 0
    assert body_strict["flagged"] is True
    assert len(body_strict["issues"]) >= 1

    # Invalid out-of-range thresholds return 422
    for bad in (0.01, 1.5):
        res_bad = client.post(
            "/api/analyze",
            json={"code": demo_code, "filename": "CreativeDashboard.tsx", "flag_threshold": bad},
        )
        assert res_bad.status_code == 422

    # Multipart upload also respects flag_threshold and rejects NaN/Inf
    res_form = client.post(
        "/api/analyze",
        files={"file": ("CreativeDashboard.tsx", demo_code.encode("utf-8"), "text/plain")},
        data={"model": "random_forest", "flag_threshold": "0.95"},
    )
    assert res_form.status_code == 200
    assert res_form.json()["flagged"] is False
    assert res_form.json()["flag_threshold"] == 0.95

    for bad_str in ("nan", "inf", "-inf"):
        res_nan = client.post(
            "/api/analyze",
            files={"file": ("CreativeDashboard.tsx", demo_code.encode("utf-8"), "text/plain")},
            data={"model": "random_forest", "flag_threshold": bad_str},
        )
        assert res_nan.status_code == 422


def test_ide_hook_supports_all_code_languages_and_skips_non_code() -> None:
    hook = _load_hook_module()
    for code_file in ("main.py", "driver.c", "engine.cpp", "App.java", "svc.go", "lib.rs", "view.tsx", "script.rb"):
        assert hook._should_analyze_path(Path(code_file)) is True
    for non_code in ("logo.png", "data.csv", "config.json", "notes.md", "styles.css", "bundle.min.js", "types.d.ts"):
        assert hook._should_analyze_path(Path(non_code)) is False
    for vendor_path in ("node_modules/pkg/index.js", "frontend/dist/app.js", "backend/__pycache__/x.py"):
        assert hook._should_analyze_path(Path(vendor_path)) is False

    assert hook._is_flagged({"classification": "Structured", "flagged": False}, 0.60) is False
    assert hook._is_flagged({"classification": "Unstructured", "flagged": True}, 0.60) is True
    assert hook._is_flagged({"probabilities": {"unstructured": 0.55}}, 0.60) is False
    assert hook._is_flagged({"probabilities": {"unstructured": 0.55}}, 0.50) is True


def test_production_headers_version_and_cache(client: TestClient) -> None:
    h = client.get("/api/health")
    assert h.status_code == 200
    assert h.headers.get("X-Content-Type-Options") == "nosniff"
    assert h.headers.get("X-Frame-Options") == "DENY"
    assert h.headers.get("Referrer-Policy") == "no-referrer"
    assert "X-Response-Time-Ms" in h.headers
    assert h.json().get("model_version") == "4.0.0"

    sample = "def greet(name: str) -> str:\n    return f'hi {name}'\n"
    r1 = client.post("/api/analyze", json={"code": sample, "filename": "a.py"})
    r2 = client.post("/api/analyze", json={"code": sample, "filename": "b.py"})
    assert r1.status_code == 200 and r2.status_code == 200
    assert r1.json()["filename"] == "a.py"
    assert r2.json()["filename"] == "b.py"
    assert r1.json()["probabilities"] == r2.json()["probabilities"]


def test_error_cases(client: TestClient) -> None:
    for non_code in ("image.png", "data.csv", "settings.json", "readme.md"):
        res = client.post("/api/analyze", json={"code": "const x = 1;", "filename": non_code})
        assert res.status_code == 400

    empty_code = client.post("/api/analyze", json={"code": "   \n  ", "filename": "empty.py"})
    assert empty_code.status_code == 400

    bad_model = client.post("/api/analyze", json={"code": "const x = 1;", "filename": "app.js", "model": "xgboost"})
    assert bad_model.status_code == 400
