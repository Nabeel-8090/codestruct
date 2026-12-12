export type SupportedExtension = ".js" | ".jsx" | ".ts" | ".tsx";

export interface Probabilities {
  structured: number;
  unstructured: number;
}

export interface IssueItem {
  id: string;
  title: string;
  severity: "warning" | "high";
  metric: string;
  value: number;
  threshold: number;
  description: string;
}

export interface AnalyzeResponse {
  success: boolean;
  filename: string;
  extension: string;
  prediction: 0 | 1;
  classification: "Structured" | "Unstructured";
  model: string;
  model_display_name: string;
  probabilities: Probabilities;
  probability_note: string;
  features: Record<string, number>;
  issues: IssueItem[];
  summary: string;
}

export interface ModelValidationMetrics {
  accuracy?: number;
  precision?: number;
  recall?: number;
  f1?: number;
  confusion_matrix?: number[][];
}

export interface ModelInfo {
  name: string;
  display_name: string;
  role: string;
  is_primary: boolean;
  available: boolean;
  validation_metrics: ModelValidationMetrics;
}

export interface ModelsResponse {
  primary_model: string | null;
  model_version: string | null;
  feature_columns: string[];
  limitation_note: string | null;
  models: ModelInfo[];
}

export interface HealthResponse {
  status: "ok" | "degraded";
  models_loaded: number;
  available_models: string[];
  primary_model: string | null;
}
