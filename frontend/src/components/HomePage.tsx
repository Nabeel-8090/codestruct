import type { HealthResponse } from "../types/api";
import type { PageId } from "../types/routes";
import { HeroConstellation3D } from "./HeroConstellation3D";
import { IdeSetupCard } from "./IdeSetupCard";

interface HomePageProps {
  health: HealthResponse | null;
  healthError: boolean;
  flagThreshold: number;
  onFlagThresholdChange: (next: number) => void;
  onNavigate: (page: PageId) => void;
}

export function HomePage({
  health,
  healthError,
  flagThreshold,
  onFlagThresholdChange,
  onNavigate,
}: HomePageProps) {
  const isOnline = Boolean(health && health.status === "ok" && !healthError);

  return (
    <div className="minimal-home">
      <div className="minimal-home-topbar">
        <span className="status-pill" aria-live="polite">
          <span className={`status-dot ${isOnline ? "" : "offline"}`} aria-hidden="true" />
          {isOnline ? "API Ready" : healthError ? "API Offline" : "Connecting…"}
        </span>
      </div>

      <div className="minimal-constellation-stage">
        <HeroConstellation3D />
      </div>

      <div className="minimal-home-head">
        <div className="shop-wordmark">
          <span>codestruct</span>
          <span className="wordmark-dot" />
        </div>
        <p className="hero-lead">
          Connect your coding agent once. Silent when clean — flags only when code needs restructuring.
        </p>
      </div>

      <div className="minimal-card-wrap">
        <IdeSetupCard
          flagThreshold={flagThreshold}
          onFlagThresholdChange={onFlagThresholdChange}
          defaultShowCode={false}
        />
      </div>

      <div className="minimal-manual-link">
        <button
          type="button"
          className="ide-ghost-toggle"
          onClick={() => onNavigate("random_forest")}
        >
          Or test a file manually →
        </button>
      </div>
    </div>
  );
}
