const BASE = "http://localhost:5000/api";
async function request(path, options = {}) {
  const response = await fetch(`${BASE}${path}`, {
    headers: { "Content-Type": "application/json", ...(options.headers || {}) },
    ...options
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.message || "Request failed");
  return data;
}
export const api = {
  list: (params = {}) => request(`/complaints?${new URLSearchParams(params)}`),
  stats: () => request("/complaints/stats"),
  create: (body) => request("/complaints", { method: "POST", body: JSON.stringify(body) }),
  update: (id, status) => request(`/complaints/${id}`, { method: "PATCH", body: JSON.stringify({ status }) }),
  remove: (id) => request(`/complaints/${id}`, { method: "DELETE" }),
  reset: () => request("/demo/reset", { method: "POST" })
};
