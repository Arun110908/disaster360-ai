const API_BASE = (import.meta.env?.VITE_API_BASE_URL || "").replace(/\/$/, "");

async function request(path, options = {}) {
  const url = `${API_BASE}${path}`;
  let res;
  try {
    res = await fetch(url, {
      headers: { "Content-Type": "application/json", ...(options.headers || {}) },
      ...options,
    });
  } catch {
    throw new Error("Unable to reach server API.");
  }
  const ct = res.headers.get("content-type") || "";
  const data = ct.includes("application/json") ? await res.json().catch(() => ({})) : await res.text().catch(() => "");
  if (!res.ok) {
    const err = new Error((typeof data === "object" && data?.error) || `Request failed (${res.status})`);
    err.status = res.status;
    err.errors = typeof data === "object" ? data?.errors : undefined;
    throw err;
  }
  return data;
}

export const api = {
  health: () => request("/api/health"),
  list: () => request("/api/incidents"),
  stats: () => request("/api/stats"),
  create: (body) => request("/api/incidents", { method: "POST", body: JSON.stringify(body) }),
  update: (id, body) => request(`/api/incidents/${id}`, { method: "PATCH", body: JSON.stringify(body) }),
  remove: (id) => request(`/api/incidents/${id}`, { method: "DELETE" }),
  classify: (body) => request("/api/classify", { method: "POST", body: JSON.stringify(body) }),
};
