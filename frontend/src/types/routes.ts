export type ModelKey = "random_forest" | "decision_tree" | "logistic_regression";
export type PageId = "home" | ModelKey | "compare" | "ide_connect";

export interface PageMeta {
  id: PageId;
  path: string;
  navLabel: string;
  badge: string;
  headline: string;
  description: string;
  ctaLabel: string;
  preprocessingNote: string;
}

export const WORKBENCH_PAGES: Array<ModelKey | "compare"> = [
  "random_forest",
  "decision_tree",
  "logistic_regression",
  "compare",
];

export const PAGE_ORDER: PageId[] = ["home", ...WORKBENCH_PAGES, "ide_connect"];

export const PAGE_META: Record<PageId, PageMeta> = {
  home: {
    id: "home",
    path: "/",
    navLabel: "Home",
    badge: "CodeStruct Platform",
    headline: "Discover code structure.",
    description:
      "Interactive 3D metric constellation and multi-model ML classification for JavaScript, JSX, TypeScript, and TSX.",
    ctaLabel: "Open Workbench",
    preprocessingNote: "15 AST, Lizard & cohesion metrics",
  },
  random_forest: {
    id: "random_forest",
    path: "/random-forest",
    navLabel: "Random Forest",
    badge: "Primary Ensemble",
    headline: "Random Forest",
    description:
      "100-tree bagging ensemble selected on validation performance, modeling non-linear interactions across all 15 software metrics.",
    ctaLabel: "Analyze with Random Forest",
    preprocessingNote: "SimpleImputer (median) · Unscaled tree features",
  },
  decision_tree: {
    id: "decision_tree",
    path: "/decision-tree",
    navLabel: "Decision Tree",
    badge: "Tree Baseline",
    headline: "Decision Tree",
    description:
      "Depth-constrained entropy classifier (max depth 4) providing an interpretable single-tree decision boundary baseline.",
    ctaLabel: "Analyze with Decision Tree",
    preprocessingNote: "SimpleImputer (median) · Unscaled tree features",
  },
  logistic_regression: {
    id: "logistic_regression",
    path: "/logistic-regression",
    navLabel: "Logistic Regression",
    badge: "Scaled Linear",
    headline: "Logistic Regression",
    description:
      "L2-regularized linear classifier with fitted StandardScaler preprocessing, weighting normalized metric magnitudes.",
    ctaLabel: "Analyze with Logistic Regression",
    preprocessingNote: "SimpleImputer (median) + StandardScaler (fit on train)",
  },
  compare: {
    id: "compare",
    path: "/compare",
    navLabel: "Compare All",
    badge: "3-Model Benchmark",
    headline: "Compare All Models",
    description:
      "Run your code once across Random Forest, Decision Tree, and Logistic Regression simultaneously to inspect consensus and divergence.",
    ctaLabel: "Compare All 3 Models",
    preprocessingNote: "Runs all 3 pipelines in parallel on shared 15 features",
  },
  ide_connect: {
    id: "ide_connect",
    path: "/connect-ide",
    navLabel: "Connect IDE",
    badge: "Main Feature · IDE Hook",
    headline: "Connect to your IDE.",
    description:
      "Run CodeStruct automatically on every JS/TS edit inside Antigravity, Claude Code, or Codex.",
    ctaLabel: "Open IDE Setup",
    preprocessingNote: "Zero-dependency Python 3 PostToolUse hook",
  },
};

export function pathToPage(pathname: string): PageId {
  const normalized = pathname.replace(/\/+$/, "").toLowerCase();
  if (normalized === "" || normalized === "/") return "home";
  if (normalized === "/random-forest") return "random_forest";
  if (normalized === "/decision-tree") return "decision_tree";
  if (normalized === "/logistic-regression") return "logistic_regression";
  if (normalized === "/compare") return "compare";
  if (
    normalized === "/connect-ide" ||
    normalized === "/ide-connect" ||
    normalized === "/ide"
  ) {
    return "ide_connect";
  }
  return "home";
}
