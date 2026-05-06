// ─────────────────────────────────────────────────────
//  api.js — All backend communication in one place
//  Change BASE_URL to point to your deployed backend
// ─────────────────────────────────────────────────────

const BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:8000';

async function request(path, options = {}) {
  const res = await fetch(`${BASE_URL}${path}`, {
    headers: { 'Content-Type': 'application/json', ...options.headers },
    ...options,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: 'Unknown error' }));
    throw new Error(err.detail || `HTTP ${res.status}`);
  }
  return res;
}

/** Generate full exam paper */
export async function generateExam(config) {
  const res = await request('/generate', {
    method: 'POST',
    body: JSON.stringify(config),
  });
  return res.json();
}

/** Regenerate a single question */
export async function regenerateQuestion(payload) {
  const res = await request('/regenerate-question', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  return res.json();
}

/** Fetch paper history list */
export async function getHistory() {
  const res = await request('/history');
  return res.json();
}

/** Fetch single paper by ID */
export async function getPaper(id) {
  const res = await request(`/history/${id}`);
  return res.json();
}

/** Delete a paper */
export async function deletePaper(id) {
  await request(`/history/${id}`, { method: 'DELETE' });
}

/** Save template */
export async function saveTemplate(name, config) {
  const res = await request('/templates', {
    method: 'POST',
    body: JSON.stringify({ name, config }),
  });
  return res.json();
}

/** List templates */
export async function getTemplates() {
  const res = await request('/templates');
  return res.json();
}

/** Load template */
export async function loadTemplate(id) {
  const res = await request(`/templates/${id}`);
  return res.json();
}

/** Delete template */
export async function deleteTemplate(id) {
  await request(`/templates/${id}`, { method: 'DELETE' });
}

/** Download PDF — triggers browser download */
export function downloadPDF(paperId, includeAnswers = false) {
  window.open(`${BASE_URL}/export/pdf/${paperId}?include_answers=${includeAnswers}`, '_blank');
}

/** Download DOCX — triggers browser download */
export function downloadDOCX(paperId, includeAnswers = false) {
  window.open(`${BASE_URL}/export/docx/${paperId}?include_answers=${includeAnswers}`, '_blank');
}
