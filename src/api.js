async function req(url, options = {}) {
  const r = await fetch(url, {
    headers: { "Content-Type": "application/json", ...(options.headers || {}) },
    ...options,
  });
  const d = await r.json().catch(() => ({}));
  if (!r.ok) throw Error(d.error || "Request failed");
  return d;
}
export const api = {
  dashboard: () => req("/api/dashboard.php"),
  students: (q = "") =>
    req("/api/students.php?search=" + encodeURIComponent(q)),
  departments: () => req("/api/departments.php"),
  fees: () => req("/api/fees.php"),
  createStudent: (b) =>
    req("/api/students.php", { method: "POST", body: JSON.stringify(b) }),
  updateStudent: (id, b) =>
    req("/api/students.php?id=" + id, {
      method: "PUT",
      body: JSON.stringify(b),
    }),
  deleteStudent: (id) =>
    req("/api/students.php?id=" + id, { method: "DELETE" }),
  addPayment: (b) =>
    req("/api/fees.php", { method: "POST", body: JSON.stringify(b) }),
  askAI: (message) =>
    req("/api/ai.php", { method: "POST", body: JSON.stringify({ message }) }),
};
