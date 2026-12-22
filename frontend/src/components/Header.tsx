import type { HealthResponse, ModelInfo } from "../types/api";
import { PAGE_META, WORKBENCH_PAGES, type PageId } from "../types/routes";

interface HeaderProps {
  activePage: Exclude<PageId, "home" | "ide_connect">;
  onNavigate: (page: PageId) => void;
  health: HealthResponse | null;
  healthError: boolean;
  models: ModelInfo[];
}

function formatPct(value?: number): string {
  if (typeof value !== "number") return "—";
  return `${(value * 100).toFixed(1)}%`;
}

export function Header({
  activePage,
  onNavigate,
  health,
  healthError,
  models,
}: HeaderProps) {
  const isOnline = Boolean(health && health.status === "ok" && !healthError);
  const meta = PAGE_META[activePage];
  const currentModelInfo =
    activePage === "compare"
      ? null
      : models.find((m) => m.name === activePage) ?? null;

  return (
    <header className="subpage-header">
      <div className="subpage-topbar">
        <div className="topbar-left">
          <button
            type="button"
            className="category-pill back-pill"
            onClick={() => onNavigate("home")}
          >
            <span>←</span>
            <span>Home</span>
          </button>

          <nav className="top-pills-inline" aria-label="Model switcher">
            {WORKBENCH_PAGES.map((pageId) => {
              const page = PAGE_META[pageId];
              const isActive = activePage === pageId;
              return (
                <button
                  key={pageId}
                  type="button"
                  className={`nav-pill-btn ${isActive ? "active" : ""}`}
                  onClick={() => onNavigate(pageId)}
                >
                  {page.navLabel}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="topbar-right">
          <button
            type="button"
            className="category-pill ide-jump-pill"
            onClick={() => onNavigate("ide_connect")}
          >
            <span className="pill-dot violet" />
            <span>Connect IDE</span>
          </button>

          <span className="status-pill" aria-live="polite">
            <span className={`status-dot ${isOnline ? "" : "offline"}`} aria-hidden="true" />
            {isOnline
              ? `API Ready · ${health?.models_loaded ?? 0}/3`
              : healthError
                ? "API Offline"
                : "Connecting…"}
          </span>
        </div>
      </div>

      <div className="subpage-masthead">
        <div className="masthead-lead">
          <span className="masthead-badge">{meta.badge}</span>
          <h1 className="masthead-title">{meta.headline}</h1>
          <p className="masthead-copy">{meta.description}</p>
        </div>

        <div className="masthead-stats" aria-label="Validation performance metrics">
          {currentModelInfo ? (
            <div className="stat-strip">
              <div className="stat-cell">
                <span className="stat-label">Val Accuracy</span>
                <span className="stat-val">
                  {formatPct(currentModelInfo.validation_metrics?.accuracy)}
                </span>
              </div>
              <div className="stat-cell">
                <span className="stat-label">Precision</span>
                <span className="stat-val">
                  {formatPct(currentModelInfo.validation_metrics?.precision)}
                </span>
              </div>
              <div className="stat-cell">
                <span className="stat-label">Recall</span>
                <span className="stat-val">
                  {formatPct(currentModelInfo.validation_metrics?.recall)}
                </span>
              </div>
              <div className="stat-cell">
                <span className="stat-label">Val F1</span>
                <span className="stat-val accent">
                  {formatPct(currentModelInfo.validation_metrics?.f1)}
                </span>
              </div>
            </div>
          ) : (
            <div className="stat-strip compare-strip">
              {models.map((m) => (
                <div key={m.name} className="stat-cell">
                  <span className="stat-label">{m.display_name}</span>
                  <span className={`stat-val ${m.is_primary ? "accent" : ""}`}>
                    F1 {formatPct(m.validation_metrics?.f1)}
                  </span>
                </div>
              ))}
            </div>
          )}

          <div className="masthead-langs" aria-label="Supported languages">
            <span>Supported:</span>
            <code>.py</code>
            <code>.c/.cpp</code>
            <code>.js/.ts</code>
            <code>.java</code>
            <code>.go</code>
            <code>.rs</code>
            <code>+40</code>
          </div>
        </div>
      </div>
    </header>
  );
}
