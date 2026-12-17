import { useState } from "react";
import {
  IDE_LIST,
  buildAgentPrompt,
  buildEnvOverrideSnippet,
  buildHookScript,
  buildLocalServerSnippet,
  getApiUrl,
  getIdeMeta,
  type EndpointMode,
  type IdeKey,
  type IdeSetupMeta,
} from "../data/ideSetupConfigs";
import type { HealthResponse } from "../types/api";
import type { PageId } from "../types/routes";
import { CopyCodeBlock } from "./CopyCodeBlock";

interface IdeConnectPageProps {
  health: HealthResponse | null;
  healthError: boolean;
  onNavigate: (page: PageId) => void;
}

function ApiStatusText({ health, healthError }: { health: HealthResponse | null; healthError: boolean }) {
  const isOnline = Boolean(health && health.status === "ok" && !healthError);
  if (isOnline) return <>API Ready · {health?.models_loaded ?? 0}/3</>;
  return <>{healthError ? "API Offline" : "Connecting…"}</>;
}

function IdeMasthead({ health, healthError, onNavigate }: IdeConnectPageProps) {
  const isOnline = Boolean(health && health.status === "ok" && !healthError);
  return (
    <header className="subpage-header">
      <div className="subpage-topbar">
        <div className="topbar-left">
          <button type="button" className="category-pill back-pill" onClick={() => onNavigate("home")}>
            <span>←</span>
            <span>Home</span>
          </button>
          <button type="button" className="category-pill back-pill" onClick={() => onNavigate("random_forest")}>
            <span>Manual Checker</span>
          </button>
        </div>
        <span className="status-pill" aria-live="polite">
          <span className={`status-dot ${isOnline ? "" : "offline"}`} aria-hidden="true" />
          <ApiStatusText health={health} healthError={healthError} />
        </span>
      </div>
      <div className="subpage-masthead">
        <div className="masthead-lead">
          <span className="masthead-badge">Main Feature · IDE Integration</span>
          <h1 className="masthead-title">Connect CodeStruct to your IDE.</h1>
          <p className="masthead-copy">
            Run CodeStruct automatically after every .js, .jsx, .ts, or .tsx edit in Antigravity,
            Claude Code, or Codex—getting instant restructure alerts while failing open if offline.
          </p>
        </div>
        <div className="masthead-stats" aria-label="IDE integration highlights">
          <div className="stat-strip compare-strip">
            <div className="stat-cell">
              <span className="stat-label">Zero Dependencies</span>
              <span className="stat-val">Python 3 stdlib</span>
            </div>
            <div className="stat-cell">
              <span className="stat-label">Supported</span>
              <span className="stat-val accent">.js .jsx .ts .tsx</span>
            </div>
            <div className="stat-cell">
              <span className="stat-label">Fail-Open</span>
              <span className="stat-val">Never blocks saves</span>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}

interface IdeControlsProps {
  selectedIde: IdeKey;
  endpointMode: EndpointMode;
  selectedMeta: IdeSetupMeta;
  onSelectIde: (ide: IdeKey) => void;
  onSelectEndpoint: (mode: EndpointMode) => void;
}

function IdeControlsBar({ selectedIde, endpointMode, selectedMeta, onSelectIde, onSelectEndpoint }: IdeControlsProps) {
  return (
    <section className="ide-controls-card" aria-label="IDE and endpoint selector">
      <div className="ide-controls-row">
        <div className="ide-control-group">
          <span className="ide-control-label">Select IDE / Coding Agent</span>
          <div className="pill-group ide-tab-group" role="tablist" aria-label="Supported IDEs">
            {IDE_LIST.map((ide) => (
              <button
                key={ide.id}
                type="button"
                role="tab"
                aria-selected={selectedIde === ide.id}
                className={`pill-btn ide-tab-btn ${selectedIde === ide.id ? "active" : ""}`}
                onClick={() => onSelectIde(ide.id)}
              >
                {ide.name}
              </button>
            ))}
          </div>
          <span className="ide-tagline">{selectedMeta.tagline}</span>
        </div>
        <div className="ide-control-group ide-endpoint-group">
          <span className="ide-control-label">Analysis Endpoint</span>
          <div className="pill-group endpoint-toggle" role="group" aria-label="API endpoint mode">
            <button
              type="button"
              className={`pill-btn ${endpointMode === "hosted" ? "active" : ""}`}
              onClick={() => onSelectEndpoint("hosted")}
            >
              Hosted API (Instant)
            </button>
            <button
              type="button"
              className={`pill-btn ${endpointMode === "local" ? "active" : ""}`}
              onClick={() => onSelectEndpoint("local")}
            >
              Local Server (localhost:8000)
            </button>
          </div>
          <code className="endpoint-url-chip">{getApiUrl(endpointMode)}</code>
        </div>
      </div>
    </section>
  );
}

function IdeAgentSection({ selectedMeta, agentPrompt }: { selectedMeta: IdeSetupMeta; agentPrompt: string }) {
  return (
    <section className="ide-agent-card" aria-label="Auto-setup with AI agent">
      <div className="ide-agent-head">
        <div>
          <span className="inspector-kicker">OPTION 1 · RECOMMENDED AUTO-SETUP</span>
          <h2 className="ide-agent-title">Let {selectedMeta.name} install it for you</h2>
          <p className="ide-agent-copy">
            Copy this prompt and paste it into {selectedMeta.name}—your agent will automatically create{" "}
            <code>{selectedMeta.configPath}</code> and <code>{selectedMeta.scriptPath}</code> for you.
          </p>
        </div>
        <span className="ide-instant-badge">1-Prompt Setup</span>
      </div>
      <CopyCodeBlock
        variant="dark"
        title={`${selectedMeta.name} Auto-Setup Prompt`}
        badge="Paste into Agent Chat"
        copyLabel="Copy Setup Prompt"
        code={agentPrompt}
        maxHeight={260}
      />
    </section>
  );
}

function IdeManualSection({ selectedMeta, hookScript }: { selectedMeta: IdeSetupMeta; hookScript: string }) {
  return (
    <section className="ide-manual-section" aria-label="Manual step-by-step setup">
      <div className="section-header-row">
        <h2 className="section-heading">Option 2 · Manual Setup Snippets</h2>
        <span className="section-chevron">Copy into your workspace ›</span>
      </div>
      <div className="ide-steps-grid">
        <div className="ide-step-card">
          <div className="ide-step-head">
            <span className="cap-step">STEP 01</span>
            <h3>Hook Configuration</h3>
            <p>{selectedMeta.activationNote}</p>
          </div>
          <CopyCodeBlock title={selectedMeta.configPath} badge="JSON Config" copyLabel="Copy Config" code={selectedMeta.hookConfigJson} />
        </div>
        <div className="ide-step-card">
          <div className="ide-step-head">
            <span className="cap-step">STEP 02</span>
            <h3>Hook Runner Script</h3>
            <p>
              Zero-dependency Python 3 script that calls <code>/api/analyze</code> and fails open on network errors.
            </p>
          </div>
          <CopyCodeBlock title={selectedMeta.scriptPath} badge="Python 3" copyLabel="Copy Script" code={hookScript} maxHeight={340} />
        </div>
      </div>
    </section>
  );
}

function IdeHowItWorksCard({ onNavigate }: { onNavigate: (page: PageId) => void }) {
  return (
    <div className="verdict-card ide-how-card">
      <span className="inspector-kicker">AUTOMATIC WORKFLOW</span>
      <h2 className="inspector-title">How the real-time hook works.</h2>
      <p className="inspector-copy">
        Once connected, your coding agent automatically checks structure on every file write or edit—no manual copy-pasting needed.
      </p>
      <ol className="pipeline-steps">
        <li>
          <span className="step-num">01</span>
          <div>
            <strong>Edit JS/TS File</strong>
            <span>Write or edit any .js, .jsx, .ts, or .tsx file (up to 512 KB).</span>
          </div>
        </li>
        <li>
          <span className="step-num">02</span>
          <div>
            <strong>PostToolUse Calls /api/analyze</strong>
            <span>Hook extracts 15 AST, Lizard &amp; LCOM4 metrics in the background.</span>
          </div>
        </li>
        <li>
          <span className="step-num">03</span>
          <div>
            <strong>Instant Alert or Silent Pass</strong>
            <span>Flags Unstructured code with probability &amp; top metrics; silent when Structured.</span>
          </div>
        </li>
      </ol>
      <button type="button" className="ide-workbench-link" onClick={() => onNavigate("random_forest")}>
        Prefer manual checking? Open Web Workbench →
      </button>
    </div>
  );
}

export function IdeConnectPage({ health, healthError, onNavigate }: IdeConnectPageProps) {
  const [selectedIde, setSelectedIde] = useState<IdeKey>("antigravity");
  const [endpointMode, setEndpointMode] = useState<EndpointMode>("hosted");

  const selectedMeta = getIdeMeta(selectedIde);
  const hookScript = buildHookScript(selectedIde, endpointMode);
  const agentPrompt = buildAgentPrompt(selectedMeta, endpointMode);

  return (
    <div className="workbench-shell">
      <IdeMasthead health={health} healthError={healthError} onNavigate={onNavigate} />
      <main className="workspace">
        <div className="container ide-workspace">
          <IdeControlsBar
            selectedIde={selectedIde}
            endpointMode={endpointMode}
            selectedMeta={selectedMeta}
            onSelectIde={setSelectedIde}
            onSelectEndpoint={setEndpointMode}
          />
          <IdeAgentSection selectedMeta={selectedMeta} agentPrompt={agentPrompt} />
          <IdeManualSection selectedMeta={selectedMeta} hookScript={hookScript} />
          <section className="ide-bottom-grid" aria-label="Local backend and workflow">
            <div className="ide-step-card">
              <div className="ide-step-head">
                <span className="cap-step">STEP 03 · OPTIONAL</span>
                <h3>Run CodeStruct Backend Locally</h3>
                <p>
                  The Hosted API works out of the box with zero backend setup. To run inference locally for
                  offline or private workspaces, start FastAPI on port 8000:
                </p>
              </div>
              <CopyCodeBlock title="Start Local FastAPI Server" badge="Terminal" copyLabel="Copy Commands" code={buildLocalServerSnippet()} />
              <CopyCodeBlock title="Override Hook API URL (Local)" badge="Env Var" copyLabel="Copy Env" code={buildEnvOverrideSnippet()} />
            </div>
            <IdeHowItWorksCard onNavigate={onNavigate} />
          </section>
        </div>
      </main>
    </div>
  );
}
