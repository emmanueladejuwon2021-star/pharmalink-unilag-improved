const API_BASE = '/api';

function getAuthHeaders(token) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers['Authorization'] = `Bearer ${token}`;
  return headers;
}

export async function fetchActiveQuests({ token } = {}) {
  const res = await fetch(`${API_BASE}/quests`, {
    method: 'GET',
    headers: getAuthHeaders(token)
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Failed to fetch quests');
  return data;
}

export async function fetchCompletedQuests({ token } = {}) {
  const res = await fetch(`${API_BASE}/quests/completed`, {
    method: 'GET',
    headers: getAuthHeaders(token)
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Failed to fetch completed quests');
  return data;
}

export async function submitQuestAttempt(questId, answers, { token } = {}) {
  const res = await fetch(`${API_BASE}/quests/${questId}/attempt`, {
    method: 'POST',
    headers: getAuthHeaders(token),
    body: JSON.stringify({ answers })
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Failed to submit quest attempt');
  return data;
}
