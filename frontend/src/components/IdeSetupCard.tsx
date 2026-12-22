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
} from "../data/ideSetupConfigs";
import { CopyCodeBlock, copyTextToClipboard } from "./CopyCodeBlock";
import { ThresholdControl } from "./ThresholdControl";

interface IdeSetupCardProps {
  flagThreshold: number;
  onFlagThresholdChange: (next: number) => void;
  showLocalDrawerToggle?: boolean;
}

type SetupMode = "auto" | "manual";

export function IdeSetupCard({
  flagThreshold,
  onFlagThresholdChange,
  showLocalDrawerToggle = true,
}: IdeSetupCardProps) {
  const [selectedIde, setSelectedIde] = useState<IdeKey>("antigravity");
  const [setupMode, setSetupMode] = useState<SetupMode>("auto");
  const [endpointMode, setEndpointMode] = useState<EndpointMode>("hosted");
  const [showLocalCmds, setShowLocalCmds] = useState(false);
  const [promptCopied, setPromptCopied] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => () => {
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
  }, []);

  const selectedMeta = getIdeMeta(selectedIde);
  const agentPrompt = buildAgentPrompt(selectedMeta, endpointMode, flagThreshold);
  const hookScript = buildHookScript(selectedIde, endpointMode, flagThreshold);
  const thresholdPct = Math.round(flagThreshold * 100);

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
    <section className="ide-simple-card" aria-label="IDE copy-paste setup and sensitivity">
      <div className="ide-card-toolbar">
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

        <div className="ide-toolbar-right">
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
              Manual Code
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
      </div>

      <ThresholdControl value={flagThreshold} onChange={onFlagThresholdChange} />

      {setupMode === "auto" ? (
        <div className="ide-auto-panel ide-auto-expanded">
          <div className="ide-cta-row">
            <p className="ide-simple-copy">
              Paste this prompt into <strong>{selectedMeta.name}</strong> to install{" "}
              <code>{selectedMeta.configPath}</code> and <code>{selectedMeta.scriptPath}</code>{" "}
              with a <strong>{thresholdPct}%</strong> flag threshold.
              {endpointMode === "local" && (
                <>
                  {" "}
                  Targets <code>{LOCAL_API_URL}</code>.
                </>
              )}
            </p>
            <button
              type="button"
              className={`btn-primary ide-copy-cta ${promptCopied ? "copied" : ""}`}
              onClick={() => void handleCopyPrompt()}
              aria-live="polite"
            >
              {promptCopied
                ? `✓ Copied for ${selectedMeta.name}`
                : `Copy ${selectedMeta.name} Setup Prompt`}
            </button>
          </div>

          <CopyCodeBlock
            title={`${selectedMeta.name} Agent Setup Prompt`}
            badge={`Threshold ${thresholdPct}% · All Languages`}
            copyLabel="Copy Prompt"
            code={agentPrompt}
            maxHeight={260}
          />

          {selectedMeta.id === "codex" && (
            <p className="ide-meta-note">Run /hooks once inside Codex to trust the project hook.</p>
          )}
        </div>
      ) : (
        <div className="ide-manual-panel">
          <CopyCodeBlock
            title={`1. ${selectedMeta.configPath}`}
            copyLabel="Copy JSON"
            code={selectedMeta.hookConfigJson}
          />
          <CopyCodeBlock
            title={`2. ${selectedMeta.scriptPath}`}
            badge={`DEFAULT_FLAG_THRESHOLD = ${flagThreshold.toFixed(2)}`}
            copyLabel="Copy Script"
            code={hookScript}
            maxHeight={240}
          />
          <p className="ide-meta-note">{selectedMeta.activationNote}</p>
        </div>
      )}

      {showLocalDrawerToggle && (
        <div className="ide-card-foot">
          <button
            type="button"
            className="ide-ghost-toggle"
            onClick={() => setShowLocalCmds((prev) => !prev)}
          >
            {showLocalCmds ? "Hide local server commands ▴" : "Run backend locally & env vars ▾"}
          </button>
        </div>
      )}

      {showLocalDrawerToggle && showLocalCmds && (
        <div className="ide-local-drawer">
          <CopyCodeBlock
            title="Run FastAPI locally + optional env overrides"
            copyLabel="Copy"
            code={`${buildLocalServerSnippet()}\n\n${buildEnvOverrideSnippet(flagThreshold)}`}
          />
        </div>
      )}
    </section>
  );
}
