import type { PageId } from "../types/routes";

interface ModelIdleCardProps {
  activePage: PageId;
}

export function ModelIdleCard({ activePage }: ModelIdleCardProps) {
  return (
    <div className="verdict-card inspector-idle">
      <span className="inspector-kicker">
        {activePage === "compare" ? "COMPARE MODELS" : "READY"}
      </span>
      <h2 className="inspector-title">Analyze a file.</h2>
      <p className="inspector-copy">
        Paste or upload code on the left. Clean code stays unflagged; unstructured code returns
        prioritized fixes and a copyable refactor prompt.
      </p>
    </div>
  );
}
