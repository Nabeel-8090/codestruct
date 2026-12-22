# CodeStruct

CodeStruct is a universal, multi-language machine learning architecture analyzer supporting **56 registered code extensions (45+ programming languages)** — including **Python, C, C++, Java, C#, Go, Rust, PHP, Ruby, Kotlin, Bash, JavaScript, JSX, TypeScript, and TSX** — plus a universal Lizard + lexical fallback for any other source code language.

It classifies each file as **Structured** (`1`) or **Unstructured** (`0`) using **30 canonical SDA, SOLID, design-pattern, coupling, cohesion, and complexity metrics** with calibrated probabilities and a **silent-when-accurate** contract: clean code produces **zero flags, zero issue cards, and silent IDE hook output (`{}`)**; problematic code emits prioritized SDA/SOLID indicators, language-idiomatic refactoring hints, and an agent-ready `restructure_prompt`.

---

## Multi-Language Architecture

| Tier | Languages | Extraction Engine |
|---|---|---|
| **Tier 1A — JS/TS Native AST** | `.js`, `.mjs`, `.cjs`, `.jsx`, `.ts`, `.mts`, `.cts`, `.tsx` | `feature_extraction/js_ts_extractor.py` (Tree-sitter + Lizard) |
| **Tier 1B — Python Native AST** | `.py`, `.pyw` | `feature_extraction/python_extractor.py` (stdlib `ast` + Lizard + Tree-sitter fallback; Pydantic/dataclass/TypedDict DTO-aware) |
| **Tier 1C — Polyglot Native AST** | `.c`, `.h`, `.cpp`, `.cc`, `.cxx`, `.hpp`, `.hh`, `.hxx`, `.java`, `.cs`, `.go`, `.rs`, `.php`, `.rb`, `.kt`, `.kts`, `.sh`, `.bash`, `.zsh` | `feature_extraction/polyglot_ast_extractor.py` (Official Tree-sitter grammars + Lizard) |
| **Tier 2 — Universal Fallback** | `.swift`, `.scala`, `.dart`, `.lua`, `.pl`, `.pm`, `.r`, `.sql`, `.zig`, `.sol`, `.ex`, `.exs`, `.hs`, `.ml`, `.fs`, `.m`, `.mm`, `.gd`, `.vue`, `.svelte`, `.groovy`, `.clj`, `.nim`, `.f90`, `.erl`, and any unknown UTF-8 code extension | `feature_extraction/generic_extractor.py` (Lizard + structural heuristics) |

Binary, media, archive, lock, data, markup, and document extensions (`.png`, `.jpg`, `.csv`, `.json`, `.md`, `.css`, `.html`, `.min.js`, `.d.ts`, etc.) are automatically rejected by the API (`400`) and skipped silently by IDE hooks.

---

## Repository Layout

```text
codestruct/
├── .agents/
│   ├── hooks.json                  # PostToolUse hook trigger (write_file | edit_file, 20s timeout)
│   └── hooks/
│       └── codestruct_check.py     # Universal multi-language hook (skip blocklist; silent on clean)
├── backend/
│   ├── app/
│   │   ├── api/routes.py           # GET /api/health, GET /api/models, POST /api/analyze
│   │   ├── core/config.py          # Extension registries, 512 KB limit, CORS, 22 thresholds
│   │   ├── schemas/analysis.py     # Pydantic schemas (language, flagged, category, restructure_prompt)
│   │   └── services/
│   │       ├── model_service.py    # Cached Joblib model registry and probability inference
│   │       └── issue_analyzer.py   # Categorized SOLID/SDA flags & language-idiomatic agent prompts
│   └── tests/test_api.py           # 38 multi-language API, extractor, flagging & hook tests
├── dataset/
│   ├── processed/                  # features.csv and labels.csv (2,000 rows)
│   └── splits/                     # Stratified train (1,400), validation (300), test (300)
├── feature_extraction/
│   ├── code_samples/               # Generated 2,000-file multi-language corpus
│   ├── constants.py                # 30 feature names, 56-ext registry, concern layers, dup ratio
│   ├── js_ts_extractor.py          # JS/JSX/TS/TSX Tree-sitter extractor
│   ├── python_extractor.py         # Python AST extractor (DTO-schema aware)
│   ├── polyglot_ast_extractor.py   # C/C++/Java/C#/Go/Rust/PHP/Ruby/Kotlin/Bash Tree-sitter extractor
│   ├── generic_extractor.py        # Universal Lizard + lexical fallback
│   ├── language_detector.py        # Snippet auto-detector across languages
│   └── extract_features.py         # Strategy router & CLI
├── frontend/src/                   # React + TypeScript + Vite dashboard & comparison UI
├── models/
│   ├── random_forest.joblib        # Primary calibrated pipeline (CalibratedClassifierCV + RF)
│   ├── decision_tree.joblib        # Calibrated Decision Tree baseline
│   ├── logistic_regression.joblib  # Scaled Logistic Regression baseline
│   ├── metadata.json               # Model configs, feature order, importances, val metrics
│   ├── evaluation_results.json     # Validation comparison + held-out test metrics
│   └── real_world_benchmark.json   # 32-file / 12-language real-world benchmark report
├── testing/real_world_benchmark/   # 24 strictly held-out multi-language benchmark files
│   ├── structured/                 # 12 idiomatic clean files (py, c, cpp, java, go, rs, cs, php, rb, ts)
│   └── unstructured/               # 12 messy/SOLID-violating files across all languages
└── training/
    ├── gen_polyglot.py             # Generators for Python/C/C++/Java/Go/Rust/C#/PHP/Ruby
    ├── generate_dataset.py         # Reproducible 2,000-sample multi-language corpus generator
    ├── split_dataset.py            # Reproducible 70/15/15 stratified split (random_state=42)
    ├── preprocess.py               # Canonical 30-feature ordering, median imputation, scaling
    ├── train.py                    # Regularized tuning + 5-fold sigmoid calibration
    ├── evaluate.py                 # Validation comparison + held-out test evaluation
    └── benchmark_real_world.py     # Real-world 32-file multi-language benchmark runner
```

---

## Dataset, Calibration & Results (`v3.0.0`)

- **Corpus Size & Balance:** **2,000** syntax-validated multi-language files (**1,000** Structured, **1,000** Unstructured):
  - `240` `.py`, `200` `.c`, `200` `.js`, `200` `.jsx`, `200` `.ts`, `200` `.tsx`, `160` `.cpp`, `160` `.java`, `120` `.go`, `120` `.rs`, `80` `.cs`, `60` `.php`, `60` `.rb`.
- **Stratified Splits (`random_state=42`):** `1,400` Train (`70%`) / `300` Validation (`15%`) / `300` Held-Out Test (`15%`).
- **Probability Calibration:** `DecisionTreeClassifier` and `RandomForestClassifier` are wrapped in 5-fold sigmoid `CalibratedClassifierCV` to eliminate degenerate flat `99%` spikes.

### Validation & Held-Out Test (`n = 300` each)

| Model | Key Settings | Val Acc | Val F1 | Val AUC | Val Brier |
|---|---|---:|---:|---:|---:|
| **Random Forest** *(primary)* | `n_estimators=150`, `max_depth=12`, `min_samples_leaf=2`, calibrated | `1.0000` | `1.0000` | `1.0000` | `0.0033` |
| **Decision Tree** | `criterion='gini'`, `max_depth=6`, `min_samples_leaf=3`, calibrated | `1.0000` | `1.0000` | `1.0000` | `0.0000` |
| **Logistic Regression** | `alpha=0.2`, `solver='lbfgs'`, `max_iter=2000`, scaled | `1.0000` | `1.0000` | `1.0000` | `0.0001` |

*Held-out test evaluation (`random_forest`, `n = 300`):* **Accuracy / Precision / Recall / F1 = `1.0000`** (`[[150, 0], [0, 150]]`).

### Strictly Held-Out Real-World Multi-Language Benchmark (`32` files, `12` languages)

Includes the 24 hand-written files in `testing/real_world_benchmark/` plus 8 genuine repository files (`DashboardPage.tsx`, `OverviewSection.tsx`, `UnstructuredDemo.ts`, `model_service.py`, `analysis.py`, `CreativeDashboard.tsx`, `messy_demo.js`, `unstructured_demo.js`):

| Model | Accuracy | F1 | Brier | False-Flag Rate | `P(Unstr)` on Clean | `P(Unstr)` on Unstr |
|---|---:|---:|---:|---:|---|---|
| **Random Forest** *(primary)* | **`96.88%` (`31/32`)** | **`0.9697`** | `0.0852` | `5.88%` | `min 0.000 / mean 0.308 / max 0.507` | `min 0.608 / mean 0.820 / max 1.000` |
| **Logistic Regression** | **`100.00%` (`32/32`)** | **`1.0000`** | **`0.0032`** | **`0.00%`** | — | — |
| **Decision Tree** | `96.88%` (`31/32`) | `0.9697` | `0.0309` | `5.88%` | — | — |

Per-language accuracy (`random_forest`): Python `6/6`, C `4/4`, TSX `4/4`, C# `2/2`, C++ `2/2`, Go `2/2`, Java `2/2`, JavaScript `2/2`, PHP `2/2`, Ruby `2/2`, Rust `2/2`, TypeScript `1/2` (`UnstructuredDemo.ts` at borderline `0.5066`).

> **Note:** Real-world validation on 32 files across 12 languages confirms strong cross-language generalization; expanding the real-world benchmark with open-source repository samples remains recommended as an ongoing check.

---

## Execution Instructions

```powershell
# 1. Install dependencies (including all 13 official Tree-sitter grammars)
pip install -r requirements.txt

# 2. Reproduce dataset, extraction, split, calibrated training & real-world benchmark
python training/generate_dataset.py
python -m feature_extraction.extract_features --rebuild -i feature_extraction/code_samples -l feature_extraction/labels.csv -o feature_extraction/features.csv
python training/split_dataset.py
python training/train.py
python training/evaluate.py
python training/benchmark_real_world.py

# 3. Start backend
uvicorn backend.app.main:app --reload --port 8000

# 4. Start frontend
cd frontend
npm install
npm run dev

# 5. Verify tests & frontend build
python -m pytest backend/tests/test_api.py -v
cd frontend
npm run build
```

---

## Universal IDE Hook Integration

`.agents/hooks/codestruct_check.py` (and the generated Antigravity / Claude Code / Codex hooks on `/connect-ide`) now checks **every source code language automatically**, skips binary/media/data/config/doc/lock files (`SKIP_EXTENSIONS`), skips extensionless non-shebang files, returns `{}` silently when `flagged` is `false`, and injects language-idiomatic SOLID/SDA refactoring prompts when `flagged` is `true`.

## Configurable Flagging Threshold & IDE-First Dashboard

- **Default threshold:** `0.60` (`60%` Unstructured probability) — prevents borderline false flags during live coding while still catching genuine unstructured files across all languages.
- **API override:** Pass `flag_threshold` (`0.10`–`0.95`) in JSON or multipart `POST /api/analyze`, or set `CODESTRUCT_FLAG_THRESHOLD` on the backend.
- **Main Dashboard (`/`):** Displays the copy-paste IDE setup card (Antigravity, Claude Code, Codex) and live **Flag Sensitivity Threshold** slider (`30%–90%` with **Strict 50% / Balanced 60% / Relaxed 75%** presets) right at the top. Adjusting the slider updates generated hook scripts (`DEFAULT_FLAG_THRESHOLD`) and manual workbench checks live, persisted in `localStorage`.

Override the default endpoint and threshold locally with:

```powershell
$env:CODESTRUCT_API_URL = "http://127.0.0.1:8000/api/analyze"
$env:CODESTRUCT_FLAG_THRESHOLD = "0.60"
```
