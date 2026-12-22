import { useEffect, useState } from "react";
import { CodeInputPanel, type InputMode } from "./components/CodeInputPanel";
import { CompareResults } from "./components/CompareResults";
import { Header } from "./components/Header";
import { HomePage } from "./components/HomePage";
import { IdeConnectPage } from "./components/IdeConnectPage";
import { MetricsGrid } from "./components/MetricsGrid";
import { ModelIdleCard } from "./components/ModelIdleCard";
import { ResultsDashboard } from "./components/ResultsDashboard";
import { SidebarNav } from "./components/SidebarNav";
import {
  analyzePastedCode,
  analyzeUploadedFile,
  fetchHealth,
  fetchModels,
} from "./services/api";
import type { AnalyzeResponse, HealthResponse, ModelInfo } from "./types/api";
import {
  PAGE_META,
  pathToPage,
  type ModelKey,
  type PageId,
} from "./types/routes";

const ALL_MODELS: ModelKey[] = [
  "random_forest",
  "decision_tree",
  "logistic_regression",
];
const THRESHOLD_STORAGE_KEY = "codestruct_flag_threshold";
const DEFAULT_THRESHOLD = 0.6;

function loadStoredThreshold(): number {
  try {
    const raw = window.localStorage.getItem(THRESHOLD_STORAGE_KEY);
    if (!raw) return DEFAULT_THRESHOLD;
    const val = Number(raw);
    if (!Number.isFinite(val)) return DEFAULT_THRESHOLD;
    return Math.min(0.9, Math.max(0.3, Math.round(val * 20) / 20));
  } catch {
    return DEFAULT_THRESHOLD;
  }
}

export function App() {
  const [activePage, setActivePage] = useState<PageId>(() =>
    pathToPage(window.location.pathname),
  );
  const [health, setHealth] = useState<HealthResponse | null>(null);
  const [healthError, setHealthError] = useState(false);
  const [models, setModels] = useState<ModelInfo[]>([]);

  const [mode, setMode] = useState<InputMode>("paste");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [pastedCode, setPastedCode] = useState<string>("");
  const [flagThreshold, setFlagThreshold] = useState<number>(() => loadStoredThreshold());

  const handleFlagThresholdChange = (next: number) => {
    const clamped = Math.min(0.9, Math.max(0.3, Math.round(next * 20) / 20));
    setFlagThreshold(clamped);
    try {
      window.localStorage.setItem(THRESHOLD_STORAGE_KEY, clamped.toFixed(2));
    } catch {
      // Ignore storage errors
    }
  };

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [resultsByModel, setResultsByModel] = useState<
    Partial<Record<ModelKey, AnalyzeResponse>>
  >({});
  const [compareResults, setCompareResults] = useState<AnalyzeResponse[] | null>(
    null,
  );

  useEffect(() => {
    const onPopState = () => {
      setActivePage(pathToPage(window.location.pathname));
      setError(null);
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  useEffect(() => {
    let active = true;

    async function loadServerState() {
      try {
        const [healthData, modelsData] = await Promise.all([
          fetchHealth(),
          fetchModels(),
        ]);
        if (!active) return;
        setHealth(healthData);
        setHealthError(healthData.status !== "ok");
        setModels(modelsData.models);
      } catch {
        if (!active) return;
        setHealthError(true);
      }
    }

    void loadServerState();
    return () => {
      active = false;
    };
  }, []);

  const navigateTo = (page: PageId) => {
    if (page === activePage) return;
    setActivePage(page);
    setError(null);
    const targetPath = PAGE_META[page].path;
    if (window.location.pathname !== targetPath) {
      window.history.pushState(null, "", targetPath);
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleQuickLaunch = (snippet: string, targetPage: PageId) => {
    if (snippet.trim()) {
      setMode("paste");
      setPastedCode(snippet);
    }
    navigateTo(targetPage);
  };

  const runForModel = async (model: ModelKey): Promise<AnalyzeResponse> => {
    if (mode === "upload" && selectedFile) {
      return analyzeUploadedFile(selectedFile, model, flagThreshold);
    }
    return analyzePastedCode(pastedCode, model, flagThreshold);
  };

  const handleAnalyze = async () => {
    if (loading || activePage === "home" || activePage === "ide_connect") return;
    setError(null);

    if (mode === "upload") {
      if (!selectedFile) {
        setError("Please select a source code file before analyzing (binary/data/doc files are excluded).");
        return;
      }
    } else if (!pastedCode.trim()) {
      setError("Please paste source code before running analysis.");
      return;
    }

    setLoading(true);
    try {
      if (activePage === "compare") {
        const responses = await Promise.all(ALL_MODELS.map((m) => runForModel(m)));
        setCompareResults(responses);
        setResultsByModel((prev) => {
          const next = { ...prev };
          for (const res of responses) {
            next[res.model as ModelKey] = res;
          }
          return next;
        });
      } else {
        const response = await runForModel(activePage);
        setResultsByModel((prev) => ({ ...prev, [activePage]: response }));
      }
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "Unable to complete analysis. Check that the backend API is running.";
      setError(
        message === "Failed to fetch"
          ? "Backend service is unavailable. Verify the FastAPI server is running on port 8000."
          : message,
      );
    } finally {
      setLoading(false);
    }
  };

  const handleClearInput = () => {
    setError(null);
    if (mode === "upload") {
      setSelectedFile(null);
    } else {
      setPastedCode("");
    }
  };

  const handleResetAll = () => {
    setResultsByModel({});
    setCompareResults(null);
    setError(null);
    setSelectedFile(null);
    setPastedCode("");
  };

  const activeResult =
    activePage === "home" || activePage === "compare" || activePage === "ide_connect"
      ? null
      : resultsByModel[activePage] ?? null;
  const activeModelInfo =
    activePage === "home" || activePage === "compare" || activePage === "ide_connect"
      ? null
      : models.find((m) => m.name === activePage) ?? null;

  return (
    <div className="app-shell">
      <SidebarNav
        activePage={activePage}
        onNavigate={navigateTo}
        health={health}
        healthError={healthError}
      />

      <div className="app-main">
        {activePage === "home" ? (
          <HomePage
            models={models}
            health={health}
            healthError={healthError}
            initialSnippet={pastedCode}
            flagThreshold={flagThreshold}
            onFlagThresholdChange={handleFlagThresholdChange}
            onQuickLaunch={handleQuickLaunch}
            onNavigate={navigateTo}
          />
        ) : activePage === "ide_connect" ? (
          <IdeConnectPage
            health={health}
            healthError={healthError}
            flagThreshold={flagThreshold}
            onFlagThresholdChange={handleFlagThresholdChange}
            onNavigate={navigateTo}
          />
        ) : (
          <div className="workbench-shell">
            <Header
              activePage={activePage}
              onNavigate={navigateTo}
              health={health}
              healthError={healthError}
              models={models}
            />

            <main className="workspace">
              <div className="container workspace-layout">
                <div className="split-workbench">
                  <div className="workbench-col">
                    <CodeInputPanel
                      activePage={activePage}
                      mode={mode}
                      onModeChange={(nextMode) => {
                        setMode(nextMode);
                        setError(null);
                      }}
                      selectedFile={selectedFile}
                      onFileSelect={(file) => {
                        setSelectedFile(file);
                        setError(null);
                      }}
                      pastedCode={pastedCode}
                      onPastedCodeChange={setPastedCode}
                      loading={loading}
                      flagThreshold={flagThreshold}
                      onFlagThresholdChange={handleFlagThresholdChange}
                      onAnalyze={() => void handleAnalyze()}
                      onClear={handleClearInput}
                      onValidationError={(msg) => setError(msg)}
                    />

                    {error && (
                      <div className="error-banner" role="alert">
                        <span>{error}</span>
                        <button
                          type="button"
                          className="btn-secondary"
                          onClick={() => setError(null)}
                        >
                          Dismiss
                        </button>
                      </div>
                    )}
                  </div>

                  <aside className="inspector-col" aria-label="Analysis inspector">
                    {loading ? (
                      <div className="verdict-card inspector-loading" role="status" aria-live="polite">
                        <span className="spinner" aria-hidden="true" />
                        <div>
                          <p className="inspector-kicker">PROCESSING</p>
                          <h2 className="inspector-title">
                            {activePage === "compare"
                              ? "Benchmarking all 3 models…"
                              : `Running ${PAGE_META[activePage].navLabel}…`}
                          </h2>
                          <p className="inspector-copy">
                            Extracting 30 SOLID, SDA &amp; AST metrics and scoring trained classifiers.
                          </p>
                        </div>
                      </div>
                    ) : activePage !== "compare" && activeResult ? (
                      <ResultsDashboard result={activeResult} onReset={handleResetAll} />
                    ) : activePage === "compare" && compareResults ? (
                      <div className="verdict-card inspector-idle">
                        <span className="inspector-kicker">BENCHMARK COMPLETE</span>
                        <h2 className="inspector-title">3 models evaluated.</h2>
                        <p className="inspector-copy">
                          Inspect side-by-side predictions and shared metrics below, or click any
                          model to open its dedicated page.
                        </p>
                        <div className="compare-quick-votes">
                          {compareResults.map((item) => (
                            <button
                              key={item.model}
                              type="button"
                              className="quick-vote-pill"
                              onClick={() => navigateTo(item.model as PageId)}
                            >
                              <span>{item.model_display_name}</span>
                              <strong className={item.prediction === 1 ? "structured" : "unstructured"}>
                                {item.classification}
                              </strong>
                            </button>
                          ))}
                        </div>
                      </div>
                    ) : (
                      <ModelIdleCard activePage={activePage} modelInfo={activeModelInfo} />
                    )}
                  </aside>
                </div>

                {activePage !== "compare" && activeResult && !loading && (
                  <MetricsGrid features={activeResult.features} />
                )}

                {activePage === "compare" && compareResults && !loading && (
                  <CompareResults results={compareResults} onReset={handleResetAll} />
                )}
              </div>
            </main>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;
