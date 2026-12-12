import React, { useCallback, useEffect, useMemo, useState } from 'react';

export interface CodeSnippetBoxProps {
  code: string;
  language: string;
  title?: string;
  defaultShowLines?: boolean;
  onCopySuccess?: (snippet: string) => void;
}

const LANGUAGE_LABELS: Record<string, string> = {
  ts: 'TypeScript',
  tsx: 'React TSX',
  js: 'JavaScript',
  py: 'Python',
  sql: 'SQL',
};

function formatLanguageLabel(lang: string): string {
  return LANGUAGE_LABELS[lang.trim().toLowerCase()] ?? lang.toUpperCase();
}

export const CodeSnippetBox: React.FC<CodeSnippetBoxProps> = ({
  code,
  language,
  title,
  defaultShowLines = true,
  onCopySuccess,
}) => {
  const [showLineNumbers, setShowLineNumbers] = useState(defaultShowLines);
  const [copied, setCopied] = useState(false);
  const lines = useMemo(() => code.replace(/\n$/, '').split('\n'), [code]);

  useEffect(() => {
    if (!copied) return undefined;
    const timer = window.setTimeout(() => setCopied(false), 2000);
    return () => window.clearTimeout(timer);
  }, [copied]);

  const handleCopy = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      onCopySuccess?.(code);
    } catch {
      setCopied(false);
    }
  }, [code, onCopySuccess]);

  return (
    <section className="snippet-box" aria-label={title ?? 'Code snippet'}>
      <header className="snippet-header">
        <div className="snippet-meta">
          <span className="lang-pill">{formatLanguageLabel(language)}</span>
          {title && <span className="snippet-title">{title}</span>}
        </div>
        <div className="snippet-actions">
          <button type="button" onClick={() => setShowLineNumbers((prev) => !prev)}>
            {showLineNumbers ? 'Hide lines' : 'Show lines'}
          </button>
          <button type="button" onClick={handleCopy}>{copied ? 'Copied!' : 'Copy'}</button>
        </div>
      </header>
      <pre className="snippet-body"><code>{lines.map((line, idx) => (
        <div key={idx} className="snippet-line">
          {showLineNumbers && <span className="line-num">{idx + 1}</span>}
          <span className="line-text">{line || ' '}</span>
        </div>
      ))}</code></pre>
    </section>
  );
};
