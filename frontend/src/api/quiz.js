const API_BASE = '/api';

function getAuthHeaders(token) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers['Authorization'] = `Bearer ${token}`;
  return headers;
}

export async function fetchTodayQuiz({ token } = {}) {
  const res = await fetch(`${API_BASE}/quizzes/today`, {
    method: 'GET',
    headers: getAuthHeaders(token)
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || "Failed to fetch today's quiz");
  return data;
}

export async function submitQuizAttempt(quizId, answers, { token } = {}) {
  const res = await fetch(`${API_BASE}/quizzes/${quizId}/attempt`, {
    method: 'POST',
    headers: getAuthHeaders(token),
    body: JSON.stringify({ answers })
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Failed to submit quiz attempt');
  return data;
}

export async function fetchQuizStreak({ token } = {}) {
  const res = await fetch(`${API_BASE}/quizzes/streak`, {
    method: 'GET',
    headers: getAuthHeaders(token)
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Failed to fetch quiz streak');
  return data;
}

export async function fetchQuizHistory({ token } = {}) {
  const res = await fetch(`${API_BASE}/quizzes/history`, {
    method: 'GET',
    headers: getAuthHeaders(token)
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Failed to fetch quiz history');
  return data;
}
