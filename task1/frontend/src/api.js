const BASE = import.meta.env.VITE_API_URL ?? "/api";

export class ApiError extends Error {
  constructor(message, status, errors = {}) {
    super(message);
    this.status = status;
    this.errors = errors; // field -> message (from 422)
  }
}

async function request(path, options = {}) {
  let response;
  try {
    response = await fetch(`${BASE}${path}`, {
      headers: { "Content-Type": "application/json" },
      ...options,
    });
  } catch {
    throw new ApiError("Cannot reach the server. Check your connection.", 0);
  }
  if (response.status === 204) return null;

  const responseData = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new ApiError(
      responseData.error || `Request failed (${response.status})`,
      response.status,
      responseData.errors
    );
  }

  return responseData;
}

export const listTasks = () => request("/tasks");
export const createTask = (task) => request("/tasks", { method: "POST", body: JSON.stringify(task) });
export const updateTask = (id, patch) => request(`/tasks/${id}`, { method: "PATCH", body: JSON.stringify(patch) });
export const deleteTask = (id) => request(`/tasks/${id}`, { method: "DELETE" });
