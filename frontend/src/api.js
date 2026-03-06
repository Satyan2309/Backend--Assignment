// ─────────────────────────────────────────────────────────────────────────────
// api.js  —  All HTTP calls to the backend live here.
// Reads the JWT from localStorage and sends it with every protected request.
// ─────────────────────────────────────────────────────────────────────────────

const BASE = "/api/v1";

// Build request headers — include JWT if we have one
function headers() {
  const token = localStorage.getItem("token");
  return {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

// Generic fetch wrapper — throws on non-2xx responses
async function request(method, path, body) {
  const res  = await fetch(`${BASE}${path}`, {
    method,
    headers: headers(),
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || "Request failed");
  return data;
}

// ── Auth endpoints ────────────────────────────────────────────────────────────
export const register = (body) => request("POST", "/auth/register", body);
export const login    = (body) => request("POST", "/auth/login",    body);

// ── Task endpoints ────────────────────────────────────────────────────────────
export const getTasks   = ()        => request("GET",    "/tasks");
export const getTask    = (id)      => request("GET",    `/tasks/${id}`);
export const createTask = (body)    => request("POST",   "/tasks", body);
export const updateTask = (id, b)   => request("PUT",    `/tasks/${id}`, b);
export const deleteTask = (id)      => request("DELETE", `/tasks/${id}`);

// ── Admin endpoints ───────────────────────────────────────────────────────────
export const getUsers    = ()       => request("GET",    "/admin/users");
export const changeRole  = (id, r)  => request("PATCH",  `/admin/users/${id}/role`, { role: r });
export const deleteUser  = (id)     => request("DELETE", `/admin/users/${id}`);
