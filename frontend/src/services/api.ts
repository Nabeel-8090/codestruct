import type { AnalyzeResponse, HealthResponse, ModelsResponse } from "../types/api";

const API_BASE = (import.meta.env.VITE_API_BASE_URL ?? "").trim().replace(/\/+$/, "");
const REQUEST_TIMEOUT_MS = 30000;

async function fetchWithTimeout(url: string, options: RequestInit = {}): Promise<Response> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  try {
    return await fetch(url, { ...options, signal: controller.signal });
  } catch (err) {
    if (err instanceof DOMException && err.name === "AbortError") {
      throw new Error("Request timed out while waiting for the analysis API. Please try again.");
    }
    throw err;
  } finally {
    window.clearTimeout(timer);
  }
}

async function parseErrorMessage(response: Response): Promise<string> {
  try {
    const body = (await response.json()) as { detail?: string };
    if (body && typeof body.detail === "string" && body.detail.trim()) {
      return body.detail;
    }
  } catch {
    // Ignore non-JSON error body
  }
  return `Request failed with status ${response.status}.`;
}

export async function fetchHealth(): Promise<HealthResponse> {
  const res = await fetchWithTimeout(`${API_BASE}/api/health`);
  if (!res.ok) {
    throw new Error(await parseErrorMessage(res));
  }
  return (await res.json()) as HealthResponse;
}

export async function fetchModels(): Promise<ModelsResponse> {
  const res = await fetchWithTimeout(`${API_BASE}/api/models`);
  if (!res.ok) {
    throw new Error(await parseErrorMessage(res));
  }
  return (await res.json()) as ModelsResponse;
}

export async function analyzePastedCode(
  code: string,
  model: string,
  flagThreshold?: number,
): Promise<AnalyzeResponse> {
  const payload: Record<string, unknown> = { code, model };
  if (typeof flagThreshold === "number") {
    payload.flag_threshold = flagThreshold;
  }
  const res = await fetchWithTimeout(`${API_BASE}/api/analyze`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    throw new Error(await parseErrorMessage(res));
  }
  return (await res.json()) as AnalyzeResponse;
}

export async function analyzeUploadedFile(
  file: File,
  model: string,
  flagThreshold?: number,
): Promise<AnalyzeResponse> {
  const formData = new FormData();
  formData.append("file", file);
  formData.append("model", model);
  if (typeof flagThreshold === "number") {
    formData.append("flag_threshold", flagThreshold.toFixed(2));
  }

  const res = await fetchWithTimeout(`${API_BASE}/api/analyze`, {
    method: "POST",
    body: formData,
  });
  if (!res.ok) {
    throw new Error(await parseErrorMessage(res));
  }
  return (await res.json()) as AnalyzeResponse;
}
