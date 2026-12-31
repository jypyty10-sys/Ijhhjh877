const request = async (method, url, body) => {
  const response = await fetch(url, {
    method,
    headers: body ? { 'Content-Type': 'application/json' } : undefined,
    body: body ? JSON.stringify(body) : undefined,
    credentials: 'same-origin',
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(data.error || 'Something went wrong. Please try again.');
    error.status = response.status;
    throw error;
  }
  return data;
};

export const state = { user: null };

export const api = {
  me: () => request('GET', '/api/auth/me'),
  signup: (body) => request('POST', '/api/auth/signup', body),
  login: (body) => request('POST', '/api/auth/login', body),
  logout: () => request('POST', '/api/auth/logout'),
  updateProfile: (body) => request('PATCH', '/api/auth/me', body),

  events: () => request('GET', '/api/events'),
  event: (id) => request('GET', `/api/events/${id}`),
  createEvent: (body) => request('POST', '/api/events', body),
  deleteEvent: (id) => request('DELETE', `/api/events/${id}`),
  addParticipant: (id, body) => request('POST', `/api/events/${id}/participants`, body),
  removeParticipant: (id, participantId) =>
    request('DELETE', `/api/events/${id}/participants/${participantId}`),
  draw: (id) => request('POST', `/api/events/${id}/draw`),
  assignment: (id) => request('GET', `/api/events/${id}/assignment`),
  saveWishlist: (id, items) => request('PUT', `/api/events/${id}/wishlist`, { items }),
  wishlist: (id, participantId) => request('GET', `/api/events/${id}/wishlist/${participantId}`),

  invite: (token) => request('GET', `/api/invites/${token}`),
  join: (token) => request('POST', `/api/invites/${token}/join`),
};
