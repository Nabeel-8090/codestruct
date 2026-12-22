export type SupportedExtension = string;

export interface Probabilities {
  structured: number;
  unstructured: number;
}

export interface IssueItem {
  id: string;
  title: string;
  category?: string;
  severity: "warning" | "high";
  metric: string;
  value: number;
  threshold: number;
  description: string;
  recommendation?: string;
}

export interface AnalyzeResponse {
  success: boolean;
  filename: string;
  extension: string;
  language?: string;
  prediction: 0 | 1;
  classification: "Structured" | "Unstructured";
  flagged?: boolean;
  flag_threshold?: number;
  model: string;
  model_display_name: string;
  probabilities: Probabilities;
  probability_note: string;
  features: Record<string, number>;
  issues: IssueItem[];
  restructure_prompt?: string | null;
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
  default_flag_threshold?: number;
  supported_languages?: string[];
  supported_extensions?: string[];
  limitation_note: string | null;
  models: ModelInfo[];
}

export interface HealthResponse {
  status: "ok" | "degraded";
  models_loaded: number;
  available_models: string[];
  primary_model: string | null;
}
