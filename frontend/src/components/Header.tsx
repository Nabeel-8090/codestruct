import type { HealthResponse } from "../types/api";
import { PAGE_META, WORKBENCH_PAGES, type PageId } from "../types/routes";

interface HeaderProps {
  activePage: Exclude<PageId, "home" | "ide_connect">;
  onNavigate: (page: PageId) => void;
  health: HealthResponse | null;
  healthError: boolean;
}

export function Header({
  activePage,
  onNavigate,
  health,
  healthError,
}: HeaderProps) {
  const isOnline = Boolean(health && health.status === "ok" && !healthError);
  const meta = PAGE_META[activePage];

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
            {isOnline ? "API Ready" : healthError ? "API Offline" : "Connecting…"}
          </span>
        </div>
      </div>

      <div className="subpage-masthead">
        <div className="masthead-lead">
          <span className="masthead-badge">{meta.badge}</span>
          <h1 className="masthead-title">{meta.headline}</h1>
          <p className="masthead-copy">{meta.description}</p>
        </div>
      </div>
    </header>
  );
}
