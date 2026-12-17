import { useEffect, useRef, useState } from "react";
import {
  IDE_LIST,
  LOCAL_API_URL,
  buildAgentPrompt,
  buildEnvOverrideSnippet,
  buildHookScript,
  buildLocalServerSnippet,
  getIdeMeta,
  type EndpointMode,
  type IdeKey,
  type IdeSetupMeta,
} from "../data/ideSetupConfigs";
import type { HealthResponse } from "../types/api";
import type { PageId } from "../types/routes";
import { CopyCodeBlock, copyTextToClipboard } from "./CopyCodeBlock";

interface IdeConnectPageProps {
  health: HealthResponse | null;
  healthError: boolean;
  onNavigate: (page: PageId) => void;
}

type SetupMode = "auto" | "manual";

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

interface AutoSetupPanelProps {
  selectedMeta: IdeSetupMeta;
  endpointMode: EndpointMode;
  agentPrompt: string;
  promptCopied: boolean;
  showPrompt: boolean;
  onCopyPrompt: () => void;
  onTogglePrompt: () => void;
}

function AutoSetupPanel({
  selectedMeta,
  endpointMode,
  agentPrompt,
  promptCopied,
  showPrompt,
  onCopyPrompt,
  onTogglePrompt,
}: AutoSetupPanelProps) {
  return (
    <div className="ide-auto-panel">
      <p className="ide-simple-copy">
        Paste this into {selectedMeta.name} to create <code>{selectedMeta.configPath}</code> and{" "}
        <code>{selectedMeta.scriptPath}</code> automatically.
      </p>

      {endpointMode === "local" && (
        <code className="endpoint-url-chip">Uses {LOCAL_API_URL}</code>
      )}

      <button
        type="button"
        className={`btn-primary ide-copy-cta ${promptCopied ? "copied" : ""}`}
        onClick={onCopyPrompt}
        aria-live="polite"
      >
        {promptCopied
          ? `✓ Copied — paste into ${selectedMeta.name}`
          : `Copy ${selectedMeta.name} Setup Prompt`}
      </button>

      {selectedMeta.id === "codex" && (
        <p className="ide-meta-note">Run /hooks once in Codex to trust the hook.</p>
      )}

      <button type="button" className="ide-ghost-toggle" onClick={onTogglePrompt}>
        {showPrompt ? "Hide prompt ▴" : "Preview prompt ▾"}
      </button>

      {showPrompt && (
        <pre className="code-snippet-pre ide-preview-pre">
          <code>{agentPrompt}</code>
        </pre>
      )}
    </div>
  );
}

function ManualSetupPanel({
  selectedMeta,
  hookScript,
}: {
  selectedMeta: IdeSetupMeta;
  hookScript: string;
}) {
  return (
    <div className="ide-manual-panel">
      <CopyCodeBlock
        title={`1. ${selectedMeta.configPath}`}
        copyLabel="Copy"
        code={selectedMeta.hookConfigJson}
      />
      <CopyCodeBlock
        title={`2. ${selectedMeta.scriptPath}`}
        copyLabel="Copy"
        code={hookScript}
        maxHeight={220}
      />
      <p className="ide-meta-note">{selectedMeta.activationNote}</p>
    </div>
  );
}

export function IdeConnectPage({ health, healthError, onNavigate }: IdeConnectPageProps) {
  const [selectedIde, setSelectedIde] = useState<IdeKey>("antigravity");
  const [setupMode, setSetupMode] = useState<SetupMode>("auto");
  const [endpointMode, setEndpointMode] = useState<EndpointMode>("hosted");
  const [showPrompt, setShowPrompt] = useState(false);
  const [showLocalCmds, setShowLocalCmds] = useState(false);
  const [promptCopied, setPromptCopied] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => () => {
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
  }, []);

  const selectedMeta = getIdeMeta(selectedIde);
  const agentPrompt = buildAgentPrompt(selectedMeta, endpointMode);
  const hookScript = buildHookScript(selectedIde, endpointMode);

  const handleSelectIde = (ide: IdeKey) => {
    setSelectedIde(ide);
    setPromptCopied(false);
  };

  const handleCopyPrompt = async () => {
    if (!(await copyTextToClipboard(agentPrompt))) return;
    setPromptCopied(true);
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => setPromptCopied(false), 2200);
  };

  return (
    <div className="ide-simple-page">
      <div className="ide-simple-wrap">
        <div className="ide-simple-topbar">
          <button type="button" className="category-pill back-pill" onClick={() => onNavigate("home")}>
            <span>←</span>
            <span>Home</span>
          </button>
          <StatusBadge health={health} healthError={healthError} />
        </div>

        <header className="ide-simple-head">
          <h1 className="ide-simple-title">Connect to your IDE</h1>
          <p className="ide-simple-sub">Auto-check .js, .jsx, .ts, and .tsx files on every edit.</p>
          <div className="pill-group" role="tablist" aria-label="Supported IDEs">
            {IDE_LIST.map((ide) => (
              <button
                key={ide.id}
                type="button"
                role="tab"
                aria-selected={selectedIde === ide.id}
                className={`pill-btn ide-tab-btn ${selectedIde === ide.id ? "active" : ""}`}
                onClick={() => handleSelectIde(ide.id)}
              >
                {ide.name}
              </button>
            ))}
          </div>
        </header>

        <section className="ide-simple-card" aria-label="IDE setup">
          <div className="ide-card-toolbar">
            <div className="pill-group" role="group" aria-label="Setup method">
              <button
                type="button"
                className={`pill-btn ${setupMode === "auto" ? "active" : ""}`}
                onClick={() => setSetupMode("auto")}
              >
                Auto Prompt
              </button>
              <button
                type="button"
                className={`pill-btn ${setupMode === "manual" ? "active" : ""}`}
                onClick={() => setSetupMode("manual")}
              >
                Manual
              </button>
            </div>
            <div className="pill-group" role="group" aria-label="API endpoint">
              <button
                type="button"
                className={`pill-btn ${endpointMode === "hosted" ? "active" : ""}`}
                onClick={() => setEndpointMode("hosted")}
              >
                Hosted
              </button>
              <button
                type="button"
                className={`pill-btn ${endpointMode === "local" ? "active" : ""}`}
                onClick={() => setEndpointMode("local")}
              >
                Local
              </button>
            </div>
          </div>

          {setupMode === "auto" ? (
            <AutoSetupPanel
              selectedMeta={selectedMeta}
              endpointMode={endpointMode}
              agentPrompt={agentPrompt}
              promptCopied={promptCopied}
              showPrompt={showPrompt}
              onCopyPrompt={() => void handleCopyPrompt()}
              onTogglePrompt={() => setShowPrompt((prev) => !prev)}
            />
          ) : (
            <ManualSetupPanel selectedMeta={selectedMeta} hookScript={hookScript} />
          )}
        </section>

        <div className="ide-simple-footer">
          <button
            type="button"
            className="ide-ghost-toggle"
            onClick={() => setShowLocalCmds((prev) => !prev)}
          >
            {showLocalCmds ? "Hide local server ▴" : "Run backend locally ▾"}
          </button>
          <button
            type="button"
            className="ide-ghost-toggle"
            onClick={() => onNavigate("random_forest")}
          >
            Check code manually →
          </button>
        </div>

        {showLocalCmds && (
          <div className="ide-local-drawer">
            <CopyCodeBlock
              title="Run FastAPI locally (port 8000)"
              copyLabel="Copy"
              code={`${buildLocalServerSnippet()}\n\n${buildEnvOverrideSnippet()}`}
            />
          </div>
        )}
      </div>
    </div>
  );
}
