import { API_BASE_URL } from "./authApi";

async function request(path, options = {}) {
  const response = await fetch(
    `${API_BASE_URL}${path}`,
    {
      ...options,
      credentials: "include",
      cache: "no-store",
      headers: {
        "Content-Type": "application/json",
        ...options.headers,
      },
    }
  );

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const error = new Error(
      typeof data.detail === "string"
        ? data.detail
        : `Request failed (${response.status}).`
    );

    error.status = response.status;

    throw error;
  }

  return data;
}

export function startAnalysis(repositoryUrl, goal) {
  return request("/api/analyses", {
    method: "POST",
    body: JSON.stringify({
      repository_url: repositoryUrl,
      goal,
    }),
  });
}

export function getAnalysis(analysisId) {
  return request(
    `/api/analyses/${encodeURIComponent(analysisId)}`
  );
}

export function cancelAnalysis(analysisId) {
  return request(
    `/api/analyses/${encodeURIComponent(analysisId)}/cancel`,
    {
      method: "POST",
    }
  );
}

export function retryAnalysis(analysisId) {
  return request(
    `/api/analyses/${encodeURIComponent(analysisId)}/retry`,
    {
      method: "POST",
    }
  );
}

export function getAnalysisEventsUrl(analysisId) {
  return `${API_BASE_URL}/api/analyses/${encodeURIComponent(analysisId)}/events`;
}

export function checkBackendHealth() {
  return request("/health");
}

export function getAnalysisHistory() {
  return request("/api/analyses");
}

export function getDashboard() {
  return request("/api/dashboard");
}