const API_BASE = '/api';

function getAuthHeaders(token) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers['Authorization'] = `Bearer ${token}`;
  return headers;
}

// ---- FAQ ----
export async function fetchFaqs({ q, category, all = false, token } = {}) {
  const params = new URLSearchParams();
  if (q) params.append('q', q);
  if (category) params.append('category', category);
  if (all) params.append('all', 'true');

  const res = await fetch(`${API_BASE}/support/faqs?${params.toString()}`, {
    method: 'GET',
    headers: getAuthHeaders(token)
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Failed to fetch FAQs');
  return data;
}

export async function createFaq(payload, { token } = {}) {
  const res = await fetch(`${API_BASE}/support/faqs`, {
    method: 'POST',
    headers: getAuthHeaders(token),
    body: JSON.stringify(payload)
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Failed to create FAQ');
  return data;
}

export async function updateFaq(id, payload, { token } = {}) {
  const res = await fetch(`${API_BASE}/support/faqs/${id}`, {
    method: 'PATCH',
    headers: getAuthHeaders(token),
    body: JSON.stringify(payload)
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Failed to update FAQ');
  return data;
}

export async function deleteFaq(id, { token } = {}) {
  const res = await fetch(`${API_BASE}/support/faqs/${id}`, {
    method: 'DELETE',
    headers: getAuthHeaders(token)
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Failed to delete FAQ');
  return data;
}

// ---- Tickets ----
export async function createSupportTicket(payload, { token } = {}) {
  const res = await fetch(`${API_BASE}/support/tickets`, {
    method: 'POST',
    headers: getAuthHeaders(token),
    body: JSON.stringify(payload)
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Failed to submit support ticket');
  return data;
}

export async function fetchSupportTickets({ status, mine = false, token } = {}) {
  const params = new URLSearchParams();
  if (status) params.append('status', status);
  if (mine) params.append('mine', 'true');

  const res = await fetch(`${API_BASE}/support/tickets?${params.toString()}`, {
    method: 'GET',
    headers: getAuthHeaders(token)
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Failed to fetch support tickets');
  return data;
}

export async function updateSupportTicket(id, payload, { token } = {}) {
  const res = await fetch(`${API_BASE}/support/tickets/${id}`, {
    method: 'PATCH',
    headers: getAuthHeaders(token),
    body: JSON.stringify(payload)
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Failed to update support ticket');
  return data;
}

// ---- Feedback ----
export async function submitFeedback(payload, { token } = {}) {
  const res = await fetch(`${API_BASE}/support/feedback`, {
    method: 'POST',
    headers: getAuthHeaders(token),
    body: JSON.stringify(payload)
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Failed to submit feedback');
  return data;
}

export async function fetchFeedback({ status, type, token } = {}) {
  const params = new URLSearchParams();
  if (status) params.append('status', status);
  if (type) params.append('type', type);

  const res = await fetch(`${API_BASE}/support/feedback?${params.toString()}`, {
    method: 'GET',
    headers: getAuthHeaders(token)
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Failed to fetch feedback');
  return data;
}

export async function updateFeedback(id, payload, { token } = {}) {
  const res = await fetch(`${API_BASE}/support/feedback/${id}`, {
    method: 'PATCH',
    headers: getAuthHeaders(token),
    body: JSON.stringify(payload)
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Failed to update feedback');
  return data;
}
