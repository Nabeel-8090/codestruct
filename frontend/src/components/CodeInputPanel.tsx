import { useRef, useState } from "react";
import type { DragEvent, ChangeEvent } from "react";
import type { SupportedExtension } from "../types/api";
import { PAGE_META, type PageId } from "../types/routes";

export type InputMode = "upload" | "paste";

const SUPPORTED_EXTENSIONS: SupportedExtension[] = [".js", ".jsx", ".ts", ".tsx"];

interface CodeInputPanelProps {
  activePage: PageId;
  mode: InputMode;
  onModeChange: (mode: InputMode) => void;
  selectedFile: File | null;
  onFileSelect: (file: File | null) => void;
  pastedCode: string;
  onPastedCodeChange: (value: string) => void;
  loading: boolean;
  onAnalyze: () => void;
  onClear: () => void;
  onValidationError: (message: string) => void;
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  return `${(bytes / 1024).toFixed(1)} KB`;
}

function hasSupportedExtension(name: string): boolean {
  const lower = name.toLowerCase();
  return SUPPORTED_EXTENSIONS.some((ext) => lower.endsWith(ext));
}

export function CodeInputPanel({
  activePage,
  mode,
  onModeChange,
  selectedFile,
  onFileSelect,
  pastedCode,
  onPastedCodeChange,
  loading,
  onAnalyze,
  onClear,
  onValidationError,
}: CodeInputPanelProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const pageMeta = PAGE_META[activePage];

  const handleFiles = (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    if (fileList.length > 1) {
      onValidationError("Only one source file can be analyzed at a time. Using the first file.");
    }
    const file = fileList[0];
    if (!hasSupportedExtension(file.name)) {
      onValidationError(
        `Unsupported file extension for "${file.name}". Only .js, .jsx, .ts, and .tsx files are supported.`,
      );
      return;
    }
    onFileSelect(file);
  };

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragging(false);
    if (loading) return;
    handleFiles(event.dataTransfer.files);
  };

  const handleFileInputChange = (event: ChangeEvent<HTMLInputElement>) => {
    handleFiles(event.target.files);
    event.target.value = "";
  };

  const canClear =
    mode === "upload" ? selectedFile !== null : pastedCode.trim().length > 0;
  const lineCount = pastedCode ? pastedCode.split(/\r?\n/).length : 0;

  return (
    <section className="workbench-card" aria-label="Source code workbench">
      <div className="workbench-bar">
        <div className="pill-group" role="tablist" aria-label="Code input mode">
          <button
            type="button"
            role="tab"
            aria-selected={mode === "paste"}
            className={`pill-btn ${mode === "paste" ? "active" : ""}`}
            onClick={() => onModeChange("paste")}
            disabled={loading}
          >
            Paste Code
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === "upload"}
            className={`pill-btn ${mode === "upload" ? "active" : ""}`}
            onClick={() => onModeChange("upload")}
            disabled={loading}
          >
            Upload File
          </button>
        </div>

        <button
          type="button"
          className="link-action"
          onClick={onClear}
          disabled={loading || !canClear}
        >
          Clear input
        </button>
      </div>

      {mode === "upload" ? (
        <div className="workbench-stage">
          <div
            className={`dropzone ${isDragging ? "dragging" : ""}`}
            role="button"
            tabIndex={0}
            aria-label="Drop a .js, .jsx, .ts, or .tsx file here or press Enter to browse"
            onClick={() => !loading && fileInputRef.current?.click()}
            onKeyDown={(e) => {
              if ((e.key === "Enter" || e.key === " ") && !loading) {
                e.preventDefault();
                fileInputRef.current?.click();
              }
            }}
            onDragOver={(e) => {
              e.preventDefault();
              if (!loading) setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleDrop}
          >
            <p className="dropzone-title">Drop a source file here</p>
            <p className="dropzone-hint">
              Single .js, .jsx, .ts, or .tsx file · up to 512 KB
            </p>
            <button
              type="button"
              className="btn-secondary"
              disabled={loading}
              onClick={(e) => {
                e.stopPropagation();
                fileInputRef.current?.click();
              }}
            >
              Browse File
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept=".js,.jsx,.ts,.tsx"
              onChange={handleFileInputChange}
              hidden
            />
          </div>

          {selectedFile && (
            <div className="selected-file-bar">
              <div className="file-meta">
                <span className="file-name">{selectedFile.name}</span>
                <span className="file-size">{formatBytes(selectedFile.size)}</span>
              </div>
              <button
                type="button"
                className="link-action"
                onClick={() => onFileSelect(null)}
                disabled={loading}
              >
                Remove
              </button>
            </div>
          )}
        </div>
      ) : (
        <div className="workbench-stage">
          <textarea
            id="code-editor-input"
            className="code-textarea"
            value={pastedCode}
            onChange={(e) => onPastedCodeChange(e.target.value)}
            placeholder="Paste JavaScript, JSX, TypeScript, or TSX code here..."
            spellCheck={false}
            disabled={loading}
            aria-label="Source code editor"
          />
          <div className="editor-footer">
            <span>Auto-detects .js, .jsx, .ts, .tsx</span>
            <span className="editor-stats">
              {lineCount} {lineCount === 1 ? "line" : "lines"} · {pastedCode.length} chars
            </span>
          </div>
        </div>
      )}

      <div className="run-dock">
        <div className="dock-pipeline">
          <span className="dock-label">Pipeline</span>
          <span className="dock-note">{pageMeta.preprocessingNote}</span>
        </div>

        <button
          type="button"
          className="btn-primary run-btn"
          onClick={onAnalyze}
          disabled={loading}
        >
          {loading ? "Analyzing…" : pageMeta.ctaLabel}
        </button>
      </div>
    </section>
  );
}
