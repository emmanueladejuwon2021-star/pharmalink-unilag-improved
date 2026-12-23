const API_BASE = '/api';

function getAuthHeaders(token) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers['Authorization'] = `Bearer ${token}`;
  return headers;
}

export async function fetchMyGamification({ token } = {}) {
  const res = await fetch(`${API_BASE}/gamification/me`, {
    method: 'GET',
    headers: getAuthHeaders(token)
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Failed to load points and badges');
  return data;
}

export async function fetchLeaderboard({ period = 'all-time', level = '', limit = 20, token } = {}) {
  const params = new URLSearchParams();
  if (period) params.set('period', period);
  if (level) params.set('level', level);
  if (limit) params.set('limit', String(limit));

  const res = await fetch(`${API_BASE}/gamification/leaderboard?${params.toString()}`, {
    method: 'GET',
    headers: getAuthHeaders(token)
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Failed to load leaderboard');
  return data;
}
