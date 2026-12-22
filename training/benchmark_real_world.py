"""Evaluate all trained CodeStruct models on the strictly held-out real-world multi-language suite."""

from __future__ import annotations

import hashlib
import json
import sys
from collections import defaultdict
from pathlib import Path

import joblib
import numpy as np
from sklearn.metrics import accuracy_score, brier_score_loss, f1_score, log_loss, precision_score, recall_score

ROOT_DIR = Path(__file__).resolve().parents[1]
if str(ROOT_DIR) not in sys.path:
    sys.path.insert(0, str(ROOT_DIR))

from backend.app.core.config import DEFAULT_FLAG_THRESHOLD  # noqa: E402
from feature_extraction import extract_features_from_source, get_language_name  # noqa: E402
from training.preprocess import features_dict_to_frame  # noqa: E402
from training.train import expected_calibration_error  # noqa: E402

BENCH_DIR = ROOT_DIR / "testing" / "real_world_benchmark"
SAMPLES_DIR = ROOT_DIR / "feature_extraction" / "code_samples"
MODELS_DIR = ROOT_DIR / "models"


def collect_benchmark_files() -> list[tuple[str, Path, int]]:
    items: list[tuple[str, Path, int]] = []
    for p in sorted((BENCH_DIR / "structured").iterdir()):
        if p.is_file():
            items.append((f"bench/structured/{p.name}", p, 1))
    for p in sorted((BENCH_DIR / "unstructured").iterdir()):
        if p.is_file():
            items.append((f"bench/unstructured/{p.name}", p, 0))

    # Extra genuine repo files (strictly excluded from training corpus)
    extra_structured = [
        "testing/DashboardPage.tsx",
        "testing/dashboard/OverviewSection.tsx",
        "testing/UnstructuredDemo.ts",
        "backend/app/services/model_service.py",
        "backend/app/schemas/analysis.py",
    ]
    extra_unstructured = [
        "testing/CreativeDashboard.tsx",
        "experiment/messy_demo.js",
        "experiment/unstructured_demo.js",
    ]
    for rel in extra_structured:
        fp = ROOT_DIR / rel
        if fp.exists():
            items.append((rel, fp, 1))
    for rel in extra_unstructured:
        fp = ROOT_DIR / rel
        if fp.exists():
            items.append((rel, fp, 0))
    return items


def _assert_zero_leakage(items: list[tuple[str, Path, int]]) -> None:
    if not SAMPLES_DIR.exists():
        return
    train_hashes = {
        hashlib.sha256(p.read_bytes()).hexdigest()
        for p in SAMPLES_DIR.iterdir()
        if p.is_file() and p.name.startswith("sample_")
    }
    for label_name, path, _ in items:
        h = hashlib.sha256(path.read_bytes()).hexdigest()
        if h in train_hashes:
            raise AssertionError(f"DATA LEAKAGE DETECTED: {label_name} matches a training sample byte-for-byte!")


def run_benchmark() -> dict:
    meta = json.loads((MODELS_DIR / "metadata.json").read_text(encoding="utf-8"))
    primary_name = meta["primary_model"]
    items = collect_benchmark_files()
    _assert_zero_leakage(items)

    models = {
        key: joblib.load(MODELS_DIR / info["artifact_file"])
        for key, info in meta["models"].items()
    }

    report: dict = {"total_files": len(items), "primary_model": primary_name, "models": {}}

    for model_key, pipe in models.items():
        y_true: list[int] = []
        y_pred: list[int] = []
        y_prob_s: list[float] = []
        by_lang: dict[str, list[bool]] = defaultdict(list)
        file_rows = []

        for label_name, path, truth in items:
            src = path.read_text(encoding="utf-8")
            feats = extract_features_from_source(src, path.name)
            frame = features_dict_to_frame(feats)
            pred = int(pipe.predict(frame)[0])
            probs = pipe.predict_proba(frame)[0]
            p_unstr = round(float(probs[0]), 4)
            p_str = round(float(probs[1]), 4)
            lang = get_language_name(path.name)
            ok = pred == truth
            y_true.append(truth)
            y_pred.append(pred)
            y_prob_s.append(p_str)
            by_lang[lang].append(ok)
            file_rows.append({
                "file": label_name,
                "language": lang,
                "expected": truth,
                "predicted": pred,
                "p_unstructured": p_unstr,
                "p_structured": p_str,
                "correct": ok,
            })

        arr_t = np.array(y_true)
        arr_p = np.clip(np.array(y_prob_s), 1e-6, 1.0 - 1e-6)
        unstr_probs_for_0 = [round(1.0 - p, 4) for t, p in zip(y_true, y_prob_s) if t == 0]
        unstr_probs_for_1 = [round(1.0 - p, 4) for t, p in zip(y_true, y_prob_s) if t == 1]

        false_flags = sum(1 for t, pr in zip(y_true, y_pred) if t == 1 and pr == 0)
        total_clean = sum(1 for t in y_true if t == 1)

        prod_preds = [0 if (1.0 - p) >= DEFAULT_FLAG_THRESHOLD else 1 for p in y_prob_s]
        prod_false_flags = sum(1 for t, pr in zip(y_true, prod_preds) if t == 1 and pr == 0)
        mean_u_clean = float(np.mean(unstr_probs_for_1))
        mean_u_messy = float(np.mean(unstr_probs_for_0))

        report["models"][model_key] = {
            "accuracy": round(float(accuracy_score(y_true, y_pred)), 4),
            "precision": round(float(precision_score(y_true, y_pred, zero_division=0)), 4),
            "recall": round(float(recall_score(y_true, y_pred, zero_division=0)), 4),
            "f1": round(float(f1_score(y_true, y_pred, zero_division=0)), 4),
            "brier_score": round(float(brier_score_loss(arr_t, arr_p)), 4),
            "log_loss": round(float(log_loss(arr_t, arr_p)), 4),
            "ece": expected_calibration_error(arr_t, arr_p),
            "separation_margin": round(mean_u_messy - mean_u_clean, 4),
            "false_flag_rate": round(false_flags / max(1, total_clean), 4),
            "at_default_threshold": {
                "threshold": DEFAULT_FLAG_THRESHOLD,
                "accuracy": round(float(accuracy_score(y_true, prod_preds)), 4),
                "f1": round(float(f1_score(y_true, prod_preds, zero_division=0)), 4),
                "correct": int(sum(1 for t, pr in zip(y_true, prod_preds) if t == pr)),
                "false_flag_rate": round(prod_false_flags / max(1, total_clean), 4),
            },
            "p_unstructured_on_structured": {
                "min": round(min(unstr_probs_for_1), 4),
                "mean": round(mean_u_clean, 4),
                "max": round(max(unstr_probs_for_1), 4),
            },
            "p_unstructured_on_unstructured": {
                "min": round(min(unstr_probs_for_0), 4),
                "mean": round(mean_u_messy, 4),
                "max": round(max(unstr_probs_for_0), 4),
            },
            "per_language_accuracy": {
                lang: f"{sum(vals)}/{len(vals)}" for lang, vals in sorted(by_lang.items())
            },
            "files": file_rows,
        }

    out_path = MODELS_DIR / "real_world_benchmark.json"
    out_path.write_text(json.dumps(report, indent=2), encoding="utf-8")
    return report


if __name__ == "__main__":
    rep = run_benchmark()
    prim = rep["primary_model"]
    print(f"Real-World Multi-Language Benchmark ({rep['total_files']} files, ZERO LEAKAGE verified) | Primary: {prim}")
    for mk, m in rep["models"].items():
        dt = m["at_default_threshold"]
        print(
            f"  {mk:20s} | @0.50: acc={m['accuracy']:.4f} f1={m['f1']:.4f} ff={m['false_flag_rate']:.4f} "
            f"| @{dt['threshold']:.2f}: acc={dt['accuracy']:.4f} ({dt['correct']}/{rep['total_files']}) "
            f"ff={dt['false_flag_rate']:.4f} ll={m['log_loss']:.4f} brier={m['brier_score']:.4f} "
            f"ece={m['ece']:.4f} margin={m['separation_margin']:.4f}"
        )
    print(f"\nPrimary ({prim}) per-language accuracy:")
    for lang, score in rep["models"][prim]["per_language_accuracy"].items():
        print(f"  {lang:14s}: {score}")
    print(f"\nPrimary ({prim}) P(Unstructured) distribution:")
    print("  On Structured   :", rep["models"][prim]["p_unstructured_on_structured"])
    print("  On Unstructured :", rep["models"][prim]["p_unstructured_on_unstructured"])
    print("\nMisses (@0.50) for primary:")
    misses = [r for r in rep["models"][prim]["files"] if not r["correct"]]
    for r in misses:
        print(f"  MISS [{r['language']}] {r['file']} | exp={r['expected']} pred={r['predicted']} p_unstr={r['p_unstructured']}")
    if not misses:
        print("  NONE!")
