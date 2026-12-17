import { Fragment } from "react";
import type { HealthResponse } from "../types/api";
import { PAGE_META, PAGE_ORDER, type PageId } from "../types/routes";

interface SidebarNavProps {
  activePage: PageId;
  onNavigate: (page: PageId) => void;
  health: HealthResponse | null;
  healthError: boolean;
}

function NavIcon({ pageId }: { pageId: PageId }) {
  switch (pageId) {
    case "home":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <path d="M3 10.5L12 3l9 7.5" />
          <path d="M5 9.5V20h14V9.5" />
        </svg>
      );
    case "random_forest":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="5" r="2.2" />
          <circle cx="6.5" cy="13" r="2.2" />
          <circle cx="17.5" cy="13" r="2.2" />
          <circle cx="12" cy="19" r="2.2" />
          <path d="M10.5 6.8L7.8 11.2M13.5 6.8l2.7 4.4M8.2 14.5l2.3 3M15.8 14.5l-2.3 3" />
        </svg>
      );
    case "decision_tree":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <rect x="9" y="3" width="6" height="4" rx="1.5" />
          <rect x="3" y="16" width="6" height="4" rx="1.5" />
          <rect x="15" y="16" width="6" height="4" rx="1.5" />
          <path d="M12 7v4M6 16v-3a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v3" />
        </svg>
      );
    case "logistic_regression":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <path d="M3 19c4.5 0 6.5-14 11-14s4.5 14 7 14" />
          <path d="M3 20h18" />
        </svg>
      );
    case "compare":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <rect x="3" y="4" width="5" height="16" rx="1.5" />
          <rect x="9.5" y="8" width="5" height="12" rx="1.5" />
          <rect x="16" y="12" width="5" height="8" rx="1.5" />
        </svg>
      );
    case "ide_connect":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <rect x="3" y="4" width="18" height="16" rx="2.5" />
          <path d="M7.5 9.5L10.5 12l-3 2.5" />
          <path d="M12.5 14.5h4" />
        </svg>
      );
  }
}

export function SidebarNav({
  activePage,
  onNavigate,
  health,
  healthError,
}: SidebarNavProps) {
  const isOnline = Boolean(health && health.status === "ok" && !healthError);

  return (
    <aside className="sidebar-rail" aria-label="Primary navigation">
      <a
        href="/"
        className="rail-brand"
        title="CodeStruct Home"
        onClick={(e) => {
          e.preventDefault();
          onNavigate("home");
        }}
      >
        <span className="rail-dot" />
      </a>

      <nav className="rail-nav">
        {PAGE_ORDER.map((pageId) => {
          const page = PAGE_META[pageId];
          const active = activePage === pageId;
          const isIdeItem = pageId === "ide_connect";
          return (
            <Fragment key={pageId}>
              {isIdeItem && <span className="rail-divider" aria-hidden="true" />}
              <a
                href={page.path}
                title={isIdeItem ? "Connect to IDE (Antigravity, Claude Code, Codex)" : page.navLabel}
                aria-label={page.navLabel}
                aria-current={active ? "page" : undefined}
                className={`rail-item ${isIdeItem ? "rail-item-ide" : ""} ${active ? "active" : ""}`}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate(pageId);
                }}
              >
                <NavIcon pageId={pageId} />
                <span className="rail-label">{page.navLabel}</span>
              </a>
            </Fragment>
          );
        })}
      </nav>

      <div
        className="rail-health"
        title={
          isOnline
            ? `API Ready (${health?.models_loaded ?? 0}/3 models)`
            : healthError
              ? "API Offline"
              : "Connecting…"
        }
      >
        <span className={`health-ring ${isOnline ? "online" : "offline"}`} />
      </div>
    </aside>
  );
}
