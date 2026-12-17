import { useState, type FormEvent } from "react";
import type { HealthResponse, ModelInfo } from "../types/api";
import { PAGE_META, WORKBENCH_PAGES, type PageId } from "../types/routes";
import { HeroConstellation3D } from "./HeroConstellation3D";

interface HomePageProps {
  models: ModelInfo[];
  health: HealthResponse | null;
  healthError: boolean;
  initialSnippet: string;
  onQuickLaunch: (snippet: string, targetPage: PageId) => void;
  onNavigate: (page: PageId) => void;
}

function formatMetric(value?: number): string {
  if (typeof value !== "number") return "—";
  return `${(value * 100).toFixed(1)}%`;
}

export function HomePage({
  models,
  health,
  healthError,
  initialSnippet,
  onQuickLaunch,
  onNavigate,
}: HomePageProps) {
  const [quickInput, setQuickInput] = useState(initialSnippet);
  const isOnline = Boolean(health && health.status === "ok" && !healthError);

  const handleQuickSubmit = (e: FormEvent) => {
    e.preventDefault();
    onQuickLaunch(quickInput, "random_forest");
  };

  return (
    <div className="home-canvas">
      {/* Shop Hero Constellation Stage */}
      <section className="shop-hero">
        <div className="hero-constellation-grid">
          <div className="floating-card card-tilt-left">
            <div className="floating-card-inner dark">
              <span className="floating-kicker">15 METRICS</span>
              <div className="floating-stat">NLOC · CC · LCOM4</div>
              <span className="floating-meta">Tree-sitter + Lizard AST</span>
            </div>
          </div>

          <div className="hero-center-3d">
            <HeroConstellation3D />
          </div>

          <div className="floating-card card-tilt-right">
            <div className="floating-card-inner">
              <span className="floating-kicker">API STATUS</span>
              <div className="floating-stat">
                {isOnline ? `${health?.models_loaded ?? 3} / 3 Ready` : healthError ? "Offline" : "Connecting"}
              </div>
              <span className="floating-meta">.js · .jsx · .ts · .tsx</span>
            </div>
          </div>
        </div>

        <div className="shop-wordmark">
          <span>codestruct</span>
          <span className="wordmark-dot" />
        </div>

        <p className="hero-lead">
          AI code structure classification across JavaScript &amp; TypeScript modules.
        </p>

        {/* Pill Search / Quick Launch Input with Violet Circular Submit */}
        <form className="shop-search-pill" onSubmit={handleQuickSubmit}>
          <input
            type="text"
            className="shop-search-input"
            value={quickInput}
            onChange={(e) => setQuickInput(e.target.value)}
            placeholder="Paste a JS/TS snippet or press → to open workbench..."
            aria-label="Quick code input"
          />
          <button
            type="submit"
            className="violet-submit-btn"
            aria-label="Open Random Forest workbench"
            title="Launch Random Forest Workbench"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M5 12h14" />
              <path d="M13 6l6 6-6 6" />
            </svg>
          </button>
        </form>

        {/* Category Quick-Access Pills */}
        <div className="category-pills" role="navigation" aria-label="Quick model navigation">
          <button
            type="button"
            className="category-pill category-pill-primary"
            onClick={() => onNavigate("ide_connect")}
          >
            <span className="pill-dot violet" />
            <span>Connect IDE</span>
          </button>
          {WORKBENCH_PAGES.map((pageId) => {
            const page = PAGE_META[pageId];
            return (
              <button
                key={pageId}
                type="button"
                className="category-pill"
                onClick={() => onNavigate(pageId)}
              >
                <span className={`pill-dot ${pageId === "random_forest" ? "violet" : ""}`} />
                <span>{page.navLabel}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Main Feature: Connect to IDE Banner */}
      <section className="home-section" aria-label="IDE Integration Feature">
        <div className="ide-hero-banner">
          <div className="ide-hero-copy">
            <div className="ide-hero-badges">
              <span className="ide-hero-badge accent">Main Feature</span>
              <span className="ide-hero-badge">Antigravity</span>
              <span className="ide-hero-badge">Claude Code</span>
              <span className="ide-hero-badge">Codex</span>
            </div>
            <h2 className="ide-hero-heading">Connect CodeStruct directly to your IDE.</h2>
            <p className="ide-hero-desc">
              Real-time structural alerts after every file edit—paste one prompt into your agent
              or copy the local hook snippets, alongside manual browser checks below.
            </p>
          </div>
          <button
            type="button"
            className="btn-primary ide-hero-cta"
            onClick={() => onNavigate("ide_connect")}
          >
            Connect Your IDE →
          </button>
        </div>
      </section>

      {/* Model Spotlight Grid (28px cards with 3D hover tilt & dual soft shadow) */}
      <section className="home-section">
        <div className="section-header-row">
          <h2 className="section-heading">Explore Models</h2>
          <span className="section-chevron">Select a workspace ›</span>
        </div>

        <div className="spotlight-grid">
          {WORKBENCH_PAGES.map((pageId) => {
            const page = PAGE_META[pageId];
            const modelInfo = models.find((m) => m.name === pageId);
            const isFeatured = pageId === "random_forest";
            const f1 = modelInfo?.validation_metrics?.f1;
            const acc = modelInfo?.validation_metrics?.accuracy;

            return (
              <button
                key={pageId}
                type="button"
                className={`spotlight-card ${isFeatured ? "featured-dark" : ""}`}
                onClick={() => onNavigate(pageId)}
              >
                <div className="spotlight-media">
                  <span className="spotlight-tag">{page.badge}</span>
                  <div className="spotlight-metric">
                    {pageId === "compare"
                      ? "3 Models"
                      : `F1 ${formatMetric(f1)}`}
                  </div>
                  <div className="spotlight-submetric">
                    {pageId === "compare"
                      ? "Parallel consensus & diff"
                      : `Val Accuracy ${formatMetric(acc)}`}
                  </div>
                </div>

                <div className="spotlight-body">
                  <div className="spotlight-title">{page.navLabel}</div>
                  <p className="spotlight-desc">{page.description}</p>
                  <span className="spotlight-cta">Open page →</span>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Pipeline Capability Band */}
      <section className="home-section">
        <div className="section-header-row">
          <h2 className="section-heading">Extraction Pipeline</h2>
          <span className="section-chevron">15 deterministic metrics ›</span>
        </div>

        <div className="capability-grid">
          <div className="capability-card">
            <span className="cap-step">01</span>
            <h3>Tree-sitter AST</h3>
            <p>Measures class counts, nesting depth, imports, external dependencies, and LCOM4 cohesion.</p>
          </div>
          <div className="capability-card">
            <span className="cap-step">02</span>
            <h3>Lizard Complexity</h3>
            <p>Computes non-comment LOC, function count, cyclomatic complexity, lengths, and parameter counts.</p>
          </div>
          <div className="capability-card">
            <span className="cap-step">03</span>
            <h3>Duplication Scan</h3>
            <p>Detects repeated normalized 4-line windows across the module without temporary files.</p>
          </div>
          <div className="capability-card">
            <span className="cap-step">04</span>
            <h3>Joblib Inference</h3>
            <p>Applies training-fitted preprocessing and returns class probabilities plus threshold warnings.</p>
          </div>
        </div>
      </section>
    </div>
  );
}
