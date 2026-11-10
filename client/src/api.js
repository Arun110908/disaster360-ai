async function request(url, options) {
  let res;
  try {
    res = await fetch(url, { headers: { 'Content-Type': 'application/json' }, ...options });
  } catch {
    throw new Error('Cannot reach the server. Is the backend running?');
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data.error || `Request failed (${res.status})`);
    err.fieldErrors = data.errors;
    throw err;
  }
  return data;
}

export const api = {
  list: () => request('/api/incidents'),
  stats: () => request('/api/stats'),
  create: (body) => request('/api/incidents', { method: 'POST', body: JSON.stringify(body) }),
  update: (id, body) => request(`/api/incidents/${id}`, { method: 'PATCH', body: JSON.stringify(body) }),
  remove: (id) => request(`/api/incidents/${id}`, { method: 'DELETE' }),
  classify: (body) => request('/api/classify', { method: 'POST', body: JSON.stringify(body) }),
};
