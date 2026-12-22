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
  defaultShowCode?: boolean;
}

type CodeTab = "prompt" | "manual";

export function IdeSetupCard({
  flagThreshold,
  onFlagThresholdChange,
  defaultShowCode = false,
}: IdeSetupCardProps) {
  const [selectedIde, setSelectedIde] = useState<IdeKey>("antigravity");
  const [showCode, setShowCode] = useState(defaultShowCode);
  const [codeTab, setCodeTab] = useState<CodeTab>("prompt");
  const [endpointMode, setEndpointMode] = useState<EndpointMode>("hosted");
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
    <section className="ide-simple-card" aria-label="Connect IDE and set flag threshold">
      <div className="ide-card-top-center">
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
      </div>

      <ThresholdControl value={flagThreshold} onChange={onFlagThresholdChange} compact />

      <button
        type="button"
        className={`btn-primary ide-copy-cta ${promptCopied ? "copied" : ""}`}
        onClick={() => void handleCopyPrompt()}
        aria-live="polite"
      >
        {promptCopied
          ? `✓ Copied — paste into ${selectedMeta.name}`
          : `Copy ${selectedMeta.name} Setup`}
      </button>

      <p className="ide-one-line-hint">
        Paste in {selectedMeta.name} chat to install the hook at {thresholdPct}% sensitivity.
        {endpointMode === "local" ? ` Targets ${LOCAL_API_URL}.` : ""}
      </p>

      <div className="ide-card-foot-bar">
        <button
          type="button"
          className="ide-ghost-toggle"
          onClick={() => setShowCode((prev) => !prev)}
        >
          {showCode ? "Hide code ▴" : "View code & manual setup ▾"}
        </button>

        <button
          type="button"
          className="ide-ghost-toggle"
          onClick={() => setEndpointMode((prev) => (prev === "hosted" ? "local" : "hosted"))}
          title="Switch between hosted Render API and local FastAPI server"
        >
          {endpointMode === "hosted" ? "Endpoint: Hosted ▾" : "Endpoint: Local (:8000) ▾"}
        </button>
      </div>

      {showCode && (
        <div className="ide-code-drawer">
          <div className="ide-card-top-center">
            <div className="pill-group" role="tablist" aria-label="Code view">
              <button
                type="button"
                role="tab"
                aria-selected={codeTab === "prompt"}
                className={`pill-btn ${codeTab === "prompt" ? "active" : ""}`}
                onClick={() => setCodeTab("prompt")}
              >
                Setup Prompt
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={codeTab === "manual"}
                className={`pill-btn ${codeTab === "manual" ? "active" : ""}`}
                onClick={() => setCodeTab("manual")}
              >
                Manual Files
              </button>
            </div>
          </div>

          {codeTab === "prompt" ? (
            <>
              <CopyCodeBlock
                title={`${selectedMeta.name} Setup Prompt`}
                badge={`${thresholdPct}% threshold`}
                copyLabel="Copy"
                code={agentPrompt}
                maxHeight={240}
              />
              {selectedMeta.id === "codex" && (
                <p className="ide-meta-note">Run /hooks once inside Codex to trust the project hook.</p>
              )}
            </>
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

          {endpointMode === "local" && (
            <CopyCodeBlock
              title="Run backend locally"
              copyLabel="Copy"
              code={`${buildLocalServerSnippet()}\n\n${buildEnvOverrideSnippet(flagThreshold)}`}
            />
          )}
        </div>
      )}
    </section>
  );
}
