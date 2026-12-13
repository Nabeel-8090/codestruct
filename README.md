# CodeStruct

CodeStruct is a full-stack machine learning platform that predicts whether a JavaScript or TypeScript source file (`.js`, `.jsx`, `.ts`, `.tsx`) is **Structured** (`1`) or **Unstructured** (`0`) using 15 AST, complexity, cohesion, and duplication metrics.

## Architecture

```text
codestruct/
├── dataset/
│   ├── processed/              # Processed features.csv and labels.csv
│   └── splits/                 # Reproducible stratified splits (140 train / 30 val / 30 test)
├── feature_extraction/
│   ├── code_samples/           # Historical 200-sample corpus (50 each: .js, .jsx, .ts, .tsx)
│   ├── extract_features.py     # Lizard + Tree-sitter + duplication metric extractor
│   └── __init__.py             # Reusable in-memory extraction API
├── training/
│   ├── split_dataset.py        # Stratified 140/30/30 split generator
│   ├── preprocess.py           # Shared feature ordering, imputation, and scaling pipelines
│   ├── train.py                # Tunes & trains DT, RF, LR on train/validation splits
│   └── evaluate.py             # Compares models on validation; evaluates primary once on test
├── models/                     # Saved Joblib pipelines + metadata.json + evaluation_results.json
├── backend/                    # FastAPI REST API + heuristic issue analyzer + pytest suite
├── frontend/                   # React + TypeScript UI (Vite)
├── requirements.txt
└── README.md
```

## Extracted Features (15)

`loc`, `function_count`, `class_count`, `avg_cyclomatic_complexity`, `max_cyclomatic_complexity`, `avg_function_length`, `max_function_length`, `avg_nesting_depth`, `max_nesting_depth`, `avg_params_per_function`, `import_count`, `external_dependency_count`, `avg_lcom`, `max_lcom`, `duplicate_code_ratio`.

## Machine Learning Pipeline & Results

- **Dataset:** 200 samples (`100` Structured, `100` Unstructured; `50` per extension), split into `140` train / `30` validation / `30` test (`random_state=42`, stratified).
- **Preprocessing:** Median imputation for all models; `StandardScaler` applied only to Logistic Regression (fitted on training data only).
- **Validation Performance (n = 30):**
  - **Random Forest** *(selected primary)*: Accuracy `1.0000`, Precision `1.0000`, Recall `1.0000`, F1 `1.0000`
  - **Logistic Regression**: Accuracy `1.0000`, Precision `1.0000`, Recall `1.0000`, F1 `1.0000`
  - **Decision Tree**: Accuracy `0.9667`, Precision `1.0000`, Recall `0.9333`, F1 `0.9655`
- **Final Test Evaluation (`random_forest`, n = 30):** Accuracy `0.9667`, Precision `0.9375`, Recall `1.0000`, F1 `0.9677`.
- **Limitation:** The historical dataset consists of LLM-generated code samples; high validation/test scores on synthetic data do not guarantee equivalent generalization across all real-world codebases.

## Setup & Running Locally

### 1. Python Environment & Dependencies

```bash
python -m venv venv
# Windows PowerShell:
.\venv\Scripts\Activate.ps1
pip install -r requirements.txt
```

### 2. Dataset Split, Training & Evaluation (Optional — Pre-trained Models Included)

```bash
python training/split_dataset.py
python training/train.py
python training/evaluate.py
```

### 3. Start the FastAPI Backend

```bash
uvicorn backend.app.main:app --reload --port 8000
```

Endpoints: `GET /api/health`, `GET /api/models`, `POST /api/analyze` (supports JSON `{code, filename, model}` and `multipart/form-data` file upload).

### 4. Start the React + TypeScript Frontend

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173` in your browser (Vite proxies `/api/*` to `http://127.0.0.1:8000`).

### 5. Run Tests & Production Build

```bash
pytest backend/tests/test_api.py -v
cd frontend && npm run build
```

## Antigravity IDE Hook Integration

CodeStruct includes a `PostToolUse` lifecycle hook (`.agents/hooks.json` + `.agents/hooks/codestruct_check.py`) so agentic IDEs like Antigravity automatically check every `.js`, `.jsx`, `.ts`, and `.tsx` file written or edited during "vibe coding".

### How It Works

1. Whenever Antigravity runs `write_file` or `edit_file`, `.agents/hooks.json` triggers `python hooks/codestruct_check.py`.
2. The script filters for `.js`, `.jsx`, `.ts`, and `.tsx` files (≤ 512 KB) and sends the file contents to `POST /api/analyze` (using the backend's primary `random_forest` model by default).
3. If the file is classified as `Unstructured`, the hook injects a `[CodeStruct Restructure Alert]` with the probability and top structural indicators straight into the agent's tool result so it can warn you or refactor before adding more code.
4. For non-JS/TS files, failed tool calls, or when the backend is offline, the hook **fails open** (`{}` with exit code `0`) so your workflow is never blocked.

### Attaching the Hook in Antigravity

1. **Start the CodeStruct backend** (default endpoint `http://127.0.0.1:8000/api/analyze`):

   ```bash
   python -m uvicorn backend.app.main:app --port 8000
   ```

2. **Attach to a project workspace:** Copy `.agents/hooks.json` and `.agents/hooks/codestruct_check.py` into `<your-project>/.agents/`:

   ```text
   <your-project>/
   └── .agents/
       ├── hooks.json
       └── hooks/
           └── codestruct_check.py
   ```

   *(Optional — Global setup)* To enable the hook across all Antigravity workspaces on your machine, place `hooks.json` and `hooks/codestruct_check.py` inside `~/.gemini/config/`.

3. **Custom backend URL (optional):** Set the `CODESTRUCT_API_URL` environment variable if your CodeStruct API runs on a different host or port (defaults to `http://127.0.0.1:8000/api/analyze`).
