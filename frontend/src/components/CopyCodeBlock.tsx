import { useEffect, useRef, useState } from "react";

interface CopyCodeBlockProps {
  title: string;
  badge?: string;
  code: string;
  copyLabel?: string;
  variant?: "light" | "dark";
  maxHeight?: number;
}

function writeTextFallback(text: string): boolean {
  const textarea = document.createElement("textarea");
  textarea.value = text;
  textarea.setAttribute("readonly", "");
  textarea.style.position = "fixed";
  textarea.style.opacity = "0";
  document.body.appendChild(textarea);
  textarea.select();
  try {
    return document.execCommand("copy");
  } finally {
    document.body.removeChild(textarea);
  }
}

export async function copyTextToClipboard(text: string): Promise<boolean> {
  if (!navigator.clipboard?.writeText) {
    return writeTextFallback(text);
  }
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return writeTextFallback(text);
  }
}

function CopyIcon({ copied }: { copied: boolean }) {
  return copied ? (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M20 6L9 17l-5-5" />
    </svg>
  ) : (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="9" y="9" width="13" height="13" rx="2" />
      <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
    </svg>
  );
}

export function CopyCodeBlock({
  title,
  badge,
  code,
  copyLabel = "Copy",
  variant = "light",
  maxHeight,
}: CopyCodeBlockProps) {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => () => {
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
  }, []);

  const handleCopy = async () => {
    if (!(await copyTextToClipboard(code))) return;
    setCopied(true);
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className={`code-block-shell ${variant}`}>
      <div className="code-block-header">
        <div className="code-block-meta">
          <span className="code-block-title">{title}</span>
          {badge && <span className="code-block-badge">{badge}</span>}
        </div>
        <button
          type="button"
          className={`copy-btn ${copied ? "copied" : ""}`}
          onClick={() => void handleCopy()}
          aria-live="polite"
        >
          <CopyIcon copied={copied} />
          <span>{copied ? "Copied!" : copyLabel}</span>
        </button>
      </div>
      <pre className="code-snippet-pre" style={maxHeight ? { maxHeight: `${maxHeight}px` } : undefined}>
        <code>{code}</code>
      </pre>
    </div>
  );
}
