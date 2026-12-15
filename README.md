# CodeStruct

CodeStruct is a full-stack machine learning platform that predicts whether a JavaScript or TypeScript source file (`.js`, `.jsx`, `.ts`, `.tsx`) is **Structured** (`1`) or **Unstructured** (`0`) from 15 static AST, complexity, cohesion, and duplication metrics.

It combines a reusable Lizard + Tree-sitter feature extractor, scikit-learn classification pipelines, a FastAPI REST service, a React + TypeScript web interface, and an Antigravity IDE `PostToolUse` hook for real-time code feedback.

---

## Repository Architecture

```text
codestruct/
├── .agents/
│   ├── hooks.json                  # PostToolUse hook trigger (write_file | edit_file, 20s timeout)
│   └── hooks/
│       └── codestruct_check.py     # Calls POST /api/analyze on edited JS/TS files (fails open)
├── backend/
│   ├── app/
│   │   ├── api/routes.py           # GET /api/health, GET /api/models, POST /api/analyze
│   │   ├── core/config.py          # Allowed extensions, 512 KB limit, CORS, threshold rules
│   │   ├── schemas/analysis.py     # Pydantic request/response schemas
│   │   └── services/
│   │       ├── model_service.py    # Cached Joblib model registry and probability inference
│   │       └── issue_analyzer.py   # Threshold-based structural warning indicators
│   └── tests/test_api.py           # 15 FastAPI endpoint & extension-detection tests
├── dataset/
│   ├── processed/                  # Committed features.csv and labels.csv (500 rows)
│   └── splits/                     # Committed stratified train (350), validation (75), test (75)
├── experiment/
│   ├── messy_demo.js               # Sample unstructured JS file for testing/demo
│   └── unstructured_demo.js        # Sample unstructured JS file for testing/demo
├── feature_extraction/
│   ├── code_samples/               # Raw .js/.jsx/.ts/.tsx corpus (gitignored locally)
│   ├── extract_features.py         # Lizard + Tree-sitter + line-window duplication extractor
│   ├── features.csv                # Extracted 15-feature table + target column
│   ├── labels.csv                  # Ground-truth labels (sample_id, is_structured)
│   └── __init__.py                 # Public extract_features_from_source() & detect_extension()
├── frontend/
│   ├── src/                        # React + TypeScript + Vite dashboard & comparison UI
│   ├── package.json
│   └── vite.config.ts              # Proxies /api/* to http://127.0.0.1:8000 in dev
├── models/
│   ├── decision_tree.joblib        # Primary fitted pipeline (DecisionTreeClassifier)
│   ├── random_forest.joblib        # Ensemble pipeline (RandomForestClassifier)
│   ├── logistic_regression.joblib  # Scaled linear pipeline (LogisticRegression)
│   ├── metadata.json               # Model configs, hyperparameters, feature order, val metrics
│   └── evaluation_results.json     # Validation comparison + final test evaluation
├── training/
│   ├── split_dataset.py            # Reproducible 70/15/15 stratified split (random_state=42)
│   ├── preprocess.py               # Canonical 15-feature ordering, median imputation, scaling
│   ├── train.py                    # Validation tuning, primary model selection, Joblib export
│   └── evaluate.py                 # Validation comparison + single held-out test evaluation
├── requirements.txt
└── README.md
```

> **Dataset Access Note:** The raw `feature_extraction/code_samples/` directory is excluded via `.gitignore`. All extracted feature matrices (`feature_extraction/features.csv`, `dataset/processed/`), ground-truth labels (`labels.csv`), stratified splits (`dataset/splits/`), and trained Joblib models (`models/`) are committed in the repository so dataset splitting, training, evaluation, and live inference work out of the box.

---

## Dataset & Extracted Features

- **Corpus Size & Balance:** **500** synthetically generated JavaScript/TypeScript source files (`278` Structured / `55.6%`, `222` Unstructured / `44.4%`).
- **Extension Mix:** `148` `.ts`, `134` `.tsx`, `119` `.js`, `99` `.jsx`.
- **Stratified Splits (`random_state=42`):** `350` Training (`70%`: `195` Structured, `155` Unstructured), `75` Validation (`15%`: `42` Structured, `33` Unstructured), and `75` Held-Out Test (`15%`: `41` Structured, `34` Unstructured).
- **Dataset Limitation:** Because the 500-file corpus is synthetically generated, high validation and test metrics on synthetic code do not guarantee equivalent generalization across all real-world codebases, frameworks, or minified bundles.

### 15 Static Features (Exact Pipeline Order)

| Category | Features | Extraction Tool |
|---|---|---|
| Size & Structure | `loc`, `function_count`, `class_count` | Lizard / Tree-sitter |
| Cyclomatic Complexity | `avg_cyclomatic_complexity`, `max_cyclomatic_complexity` | Lizard |
| Function Length | `avg_function_length`, `max_function_length` | Lizard |
| Nesting & Parameters | `avg_nesting_depth`, `max_nesting_depth`, `avg_params_per_function` | Tree-sitter / Lizard |
| Imports & Dependencies | `import_count`, `external_dependency_count` | Tree-sitter |
| Cohesion & Duplication | `avg_lcom`, `max_lcom`, `duplicate_code_ratio` | Tree-sitter (LCOM4) / Line-window hashing |

---

## Machine Learning Pipeline & Results

- **Preprocessing (`training/preprocess.py`):** Numeric coercion + `SimpleImputer(strategy="median")` fitted strictly on the training split (`350` samples); `StandardScaler` is applied inside the scikit-learn `Pipeline` **only** for Logistic Regression.
- **Primary Model Selection (`training/train.py`):** Selects the model with the highest validation **F1-score** (tie-broken by accuracy, then recall). Based on validation F1, **Decision Tree** (`criterion='gini'`, `max_depth=3`, `min_samples_split=2`, `min_samples_leaf=1`, `random_state=42`) was selected as the primary model.

### Training (`n = 350`) & Validation (`n = 75`) Performance

| Model | Key Settings | Train Acc | Train F1 | Val Acc | Val Prec | Val Rec | Val F1 | Val CM (`[[TN, FP], [FN, TP]]`) |
|---|---|---:|---:|---:|---:|---:|---:|---|
| **Decision Tree** *(primary)* | `criterion='gini'`, `max_depth=3` | `0.9543` | `0.9606` | **`0.9200`** | `0.8750` | `1.0000` | **`0.9333`** | `[[27, 6], [0, 42]]` |
| **Random Forest** | `n_estimators=100`, `max_depth=4`, `max_features='sqrt'` | `0.9686` | `0.9726` | `0.9067` | `0.8723` | `0.9762` | `0.9213` | `[[27, 6], [1, 41]]` |
| **Logistic Regression** | `C=0.01`, `solver='lbfgs'`, `max_iter=1000`, scaled | `0.9457` | `0.9521` | `0.9067` | `0.8723` | `0.9762` | `0.9213` | `[[27, 6], [1, 41]]` |

### Final Held-Out Test Evaluation (`decision_tree`, `n = 75`)

Evaluated once on the unseen test split (`34` Unstructured, `41` Structured):

- **Accuracy:** `0.9467` (`94.67%`)
- **Precision:** `0.9111` (`91.11%`)
- **Recall:** `1.0000` (`100.00%`)
- **F1-Score:** `0.9535` (`95.35%`)
- **Confusion Matrix:** `[[30, 4], [0, 41]]` (`TN = 30`, `FP = 4`, `FN = 0`, `TP = 41`)

---

## Execution Instructions

### Prerequisites

- **Python** 3.10+ (tested with Python 3.14)
- **Node.js** 18+ and **npm**

### 1. Set Up Python Environment

Create and activate a virtual environment from the repository root, then install Python dependencies:

**Windows (PowerShell):**

```powershell
python -m venv venv
.\venv\Scripts\Activate.ps1
pip install -r requirements.txt
```

**macOS / Linux (Bash):**

```bash
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
```

### 2. Run Feature Extraction, Splitting, Training & Evaluation *(Optional)*

Committed dataset splits and pre-trained `.joblib` models are already included in `dataset/` and `models/`. To reproduce the ML pipeline from the committed `feature_extraction/features.csv` and `labels.csv`:

```powershell
python training/split_dataset.py
python training/train.py
python training/evaluate.py
```

If you add or replace raw source files inside `feature_extraction/code_samples/`, rebuild `features.csv` first before splitting and training:

```powershell
cd feature_extraction
python extract_features.py --rebuild
cd ..
python training/split_dataset.py
python training/train.py
python training/evaluate.py
```

### 3. Start the FastAPI Backend

From the repository root (with `venv` activated):

```powershell
uvicorn backend.app.main:app --reload --port 8000
```

- **Interactive API Docs:** `http://127.0.0.1:8000/docs`
- **Endpoints:**
  - `GET /api/health` — Backend status and loaded model list
  - `GET /api/models` — Model metadata, primary model (`decision_tree`), feature list, and validation metrics
  - `POST /api/analyze` — Accepts JSON `{ "code": "...", "filename": "optional.ts", "model": "decision_tree" }` (auto-detects `.js`/`.jsx`/`.ts`/`.tsx` via Tree-sitter when `filename` is omitted) or `multipart/form-data` upload (max **512 KB**)
- **Optional Backend Environment Variables:**
  - `CODESTRUCT_MODELS_DIR` — Override path to `models/`
  - `CODESTRUCT_MAX_CODE_BYTES` — Override `524288` (512 KB) input limit
  - `CODESTRUCT_CORS_ORIGINS` — Comma-separated allowed frontend origins

### 4. Start the React + TypeScript Frontend

Open a second terminal in the `frontend/` directory:

```powershell
cd frontend
npm install
npm run dev
```

- Open **`http://localhost:5173`** in your browser (`vite.config.ts` proxies `/api/*` requests to `http://127.0.0.1:8000`).
- For deployed setups pointing to a remote backend, set `VITE_API_BASE_URL` (e.g., `https://your-backend-host.example.com`) before running `npm run build`.

### 5. Run Tests & Quick Demo Verification

With the Python `venv` active:

```powershell
pytest backend/tests/test_api.py -v
```

To verify the production frontend TypeScript check and bundle build:

```powershell
cd frontend
npm run build
```

You can also test live predictions directly in the UI or via API using the included demo files (`experiment/messy_demo.js` and `experiment/unstructured_demo.js`).

---

## Antigravity IDE Hook Integration

CodeStruct includes a `PostToolUse` hook (`.agents/hooks.json` + `.agents/hooks/codestruct_check.py`) that checks `.js`, `.jsx`, `.ts`, and `.tsx` files automatically after `write_file` or `edit_file` calls:

1. `.agents/hooks.json` runs `python hooks/codestruct_check.py` with a `20s` hook timeout.
2. `codestruct_check.py` skips unsupported files, empty files, or files over `512 KB`, and submits the source code to `POST /api/analyze` (`15s` request timeout; defaults to the backend's primary `decision_tree` model).
3. If the file is classified as **Unstructured**, the hook injects a `[CodeStruct Restructure Alert]` with the unstructured probability and top metric threshold indicators into the tool output.
4. If the API is unreachable or returns an error, the hook **fails open** (`{}` with exit code `0`) so coding is never blocked.
5. **Endpoint Configuration:** `codestruct_check.py` defaults to `https://codestruct-np2e.onrender.com/api/analyze`. Override it with your local server URL when running locally:

   ```powershell
   $env:CODESTRUCT_API_URL = "http://127.0.0.1:8000/api/analyze"
   ```

---

## Dependencies & Attribution

- **Static Analysis & Parsing:** [Lizard](https://github.com/terryyin/lizard), [Tree-sitter](https://tree-sitter.github.io/tree-sitter/) (`tree-sitter-javascript`, `tree-sitter-typescript`)
- **Machine Learning & Data:** scikit-learn, Pandas, NumPy, Joblib, OpenPyXL
- **Backend & Testing:** FastAPI, Uvicorn, Pydantic, `python-multipart`, HTTPX, pytest
- **Frontend:** React, TypeScript, Vite

**AI-Assistance Disclosure:** Generative AI coding assistants were used during development for scaffolding UI components, drafting synthetic test/training samples, and documentation support; all feature calculations, model training splits, evaluation runs, and API tests were executed and verified locally on project code and datasets.
