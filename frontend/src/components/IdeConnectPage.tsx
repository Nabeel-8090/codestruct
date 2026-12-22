import type { HealthResponse } from "../types/api";
import type { PageId } from "../types/routes";
import { IdeSetupCard } from "./IdeSetupCard";

interface IdeConnectPageProps {
  health: HealthResponse | null;
  healthError: boolean;
  flagThreshold: number;
  onFlagThresholdChange: (next: number) => void;
  onNavigate: (page: PageId) => void;
}

function StatusBadge({ health, healthError }: { health: HealthResponse | null; healthError: boolean }) {
  const isOnline = Boolean(health && health.status === "ok" && !healthError);
  const label = isOnline ? "API Ready" : healthError ? "API Offline" : "Connecting…";
  return (
    <span className="status-pill" aria-live="polite">
      <span className={`status-dot ${isOnline ? "" : "offline"}`} aria-hidden="true" />
      {label}
    </span>
  );
}

export function IdeConnectPage({
  health,
  healthError,
  flagThreshold,
  onFlagThresholdChange,
  onNavigate,
}: IdeConnectPageProps) {
  return (
    <div className="ide-simple-page">
      <div className="ide-simple-wrap ide-wide-wrap">
        <div className="ide-simple-topbar">
          <button type="button" className="category-pill back-pill" onClick={() => onNavigate("home")}>
            <span>←</span>
            <span>Home</span>
          </button>
          <StatusBadge health={health} healthError={healthError} />
        </div>

        <header className="ide-simple-head">
          <h1 className="ide-simple-title">Connect to your IDE</h1>
          <p className="ide-simple-sub">
            Auto-check Python, C/C++, JS/TS, Java, Go, Rust &amp; 40+ languages on every edit.
          </p>
        </header>

        <IdeSetupCard
          flagThreshold={flagThreshold}
          onFlagThresholdChange={onFlagThresholdChange}
          defaultShowCode={true}
        />

        <div className="ide-simple-footer">
          <button
            type="button"
            className="ide-ghost-toggle"
            onClick={() => onNavigate("random_forest")}
          >
            Check code manually →
          </button>
        </div>
      </div>
    </div>
  );
}
