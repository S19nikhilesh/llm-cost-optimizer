const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:4000';

export async function postIntake(text) {
  const res = await fetch(`${API_BASE}/api/intake`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text }),
  });
  return res.json();
}

export async function postLead(payload) {
  const res = await fetch(`${API_BASE}/api/lead`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  return res.json();
}

export async function getModels() {
    const res = await fetch(`${API_BASE}/api/models`);
    const data = await res.json();
    return data.models || [];
}

export async function postOptimize(lines) {
  const res = await fetch(`${API_BASE}/api/optimize`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ lines }),
  });
  return res.json();
}

export async function postReport(results) {
  const res = await fetch(`${API_BASE}/api/report`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ results }),
  });
  return res.json();
}

export async function getReport(id) {
  const res = await fetch(`${API_BASE}/api/report/${id}`);
  return res.json();
}