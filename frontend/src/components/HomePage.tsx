import { useState, type FormEvent } from "react";
import type { HealthResponse, ModelInfo } from "../types/api";
import { PAGE_META, WORKBENCH_PAGES, type PageId } from "../types/routes";
import { HeroConstellation3D } from "./HeroConstellation3D";
import { IdeSetupCard } from "./IdeSetupCard";

interface HomePageProps {
  models: ModelInfo[];
  health: HealthResponse | null;
  healthError: boolean;
  initialSnippet: string;
  flagThreshold: number;
  onFlagThresholdChange: (next: number) => void;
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
  flagThreshold,
  onFlagThresholdChange,
  onQuickLaunch,
  onNavigate,
}: HomePageProps) {
  const [quickInput, setQuickInput] = useState(initialSnippet);
  const isOnline = Boolean(health && health.status === "ok" && !healthError);
  const primaryModelId = (models.find((m) => m.is_primary)?.name as PageId | undefined) ?? "random_forest";
  const primaryModelLabel = PAGE_META[primaryModelId]?.navLabel ?? "Primary Model";

  const handleQuickSubmit = (e: FormEvent) => {
    e.preventDefault();
    onQuickLaunch(quickInput, primaryModelId);
  };

  return (
    <div className="home-canvas">
      {/* Main Dashboard Hero: IDE Copy-Paste Setup + Sensitivity Control First */}
      <section className="dashboard-ide-hero" aria-label="Connect IDE and adjust threshold">
        <div className="dashboard-hero-head">
          <div className="dashboard-brand-block">
            <div className="shop-wordmark dashboard-wordmark">
              <span>codestruct</span>
              <span className="wordmark-dot" />
            </div>
            <p className="dashboard-subtitle">
              Copy-paste the hook into your IDE to auto-check Python, C/C++, JS/TS, Java, Go, Rust &amp; 40+ languages on every edit — silent when clean, flags only when restructuring is needed.
            </p>
          </div>
          <span className="status-pill" aria-live="polite">
            <span className={`status-dot ${isOnline ? "" : "offline"}`} aria-hidden="true" />
            {isOnline ? `API Ready · ${health?.models_loaded ?? 3}/3` : healthError ? "API Offline" : "Connecting…"}
          </span>
        </div>

        <IdeSetupCard
          flagThreshold={flagThreshold}
          onFlagThresholdChange={onFlagThresholdChange}
        />

        {/* Quick Manual Test Bar & Model Navigation */}
        <form className="shop-search-pill dashboard-quick-bar" onSubmit={handleQuickSubmit}>
          <input
            type="text"
            className="shop-search-input"
            value={quickInput}
            onChange={(e) => setQuickInput(e.target.value)}
            placeholder="Or paste code in any language to test manually in the workbench..."
            aria-label="Quick code input"
          />
          <button
            type="submit"
            className="violet-submit-btn"
            aria-label={`Open ${primaryModelLabel} workbench`}
            title={`Launch ${primaryModelLabel} Workbench`}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M5 12h14" />
              <path d="M13 6l6 6-6 6" />
            </svg>
          </button>
        </form>

        <div className="category-pills" role="navigation" aria-label="Quick model navigation">
          {WORKBENCH_PAGES.map((pageId) => {
            const page = PAGE_META[pageId];
            return (
              <button
                key={pageId}
                type="button"
                className="category-pill"
                onClick={() => onNavigate(pageId)}
              >
                <span className={`pill-dot ${pageId === primaryModelId ? "violet" : ""}`} />
                <span>{page.navLabel}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Model Spotlight Grid */}
      <section className="home-section">
        <div className="section-header-row">
          <h2 className="section-heading">Explore Models</h2>
          <span className="section-chevron">Select a workspace ›</span>
        </div>

        <div className="spotlight-grid">
          {WORKBENCH_PAGES.map((pageId) => {
            const page = PAGE_META[pageId];
            const modelInfo = models.find((m) => m.name === pageId);
            const isFeatured = pageId === primaryModelId;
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
                  <span className="spotlight-tag">
                    {isFeatured ? "Primary Model" : page.badge}
                  </span>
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

      {/* Pipeline & Interactive 3D AST Preview */}
      <section className="home-section">
        <div className="section-header-row">
          <h2 className="section-heading">Extraction Pipeline</h2>
          <span className="section-chevron">30 SDA/SOLID metrics · 56 extensions ›</span>
        </div>

        <div className="capability-grid">
          <div className="capability-card">
            <span className="cap-step">01</span>
            <h3>SOLID &amp; Patterns</h3>
            <p>Measures SRP, OCP switches, LSP overrides, ISP interfaces, DIP instantiations, and clean GoF/DI patterns.</p>
          </div>
          <div className="capability-card">
            <span className="cap-step">02</span>
            <h3>Coupling &amp; SoC</h3>
            <p>Tracks efferent coupling, Law of Demeter chains, global state, LCOM4 cohesion, and mixed architectural layers.</p>
          </div>
          <div className="capability-card">
            <span className="cap-step">03</span>
            <h3>All Languages</h3>
            <p>Native AST parsers for 13+ languages plus Lizard fallback so every agent edit is checked accurately.</p>
          </div>
          <div className="capability-card">
            <span className="cap-step">04</span>
            <h3>Adjustable Sensitivity</h3>
            <p>Calibrated probabilities stay silent below your threshold and deliver agent-ready refactor prompts above it.</p>
          </div>
        </div>

        <div className="dashboard-constellation-wrap">
          <HeroConstellation3D />
        </div>
      </section>
    </div>
  );
}
