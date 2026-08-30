const API_BASE = '/api';

function getAuthHeader() {
  const token = localStorage.getItem('oruvia_token');
  return token ? { Authorization: `Bearer ${token}` } : {};
}

async function request(endpoint, options = {}) {
  const url = `${API_BASE}${endpoint}`;
  const headers = {
    'Content-Type': 'application/json',
    ...getAuthHeader(),
    ...options.headers
  };

  const response = await fetch(url, {
    ...options,
    headers
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.error || 'An error occurred while communicating with the server.');
  }

  return data;
}

export const api = {
  // Generic helper
  post: (endpoint, data) => request(endpoint, { method: 'POST', body: JSON.stringify(data) }),
  sendAssistantChat: (message) => request('/assistant/chat', { method: 'POST', body: JSON.stringify({ message }) }),

  // Auth
  register: (data) => request('/auth/register', { method: 'POST', body: JSON.stringify(data) }),
  login: (data) => request('/auth/login', { method: 'POST', body: JSON.stringify(data) }),
  googleLogin: (data) => request('/auth/google', { method: 'POST', body: JSON.stringify(data) }),
  getMe: () => request('/auth/me'),
  deleteAccount: () => request('/auth/delete', { method: 'DELETE' }),
  exportData: () => request('/auth/export'),

  // Shopping
  getShopping: () => request('/shopping'),
  addShopping: (data) => request('/shopping', { method: 'POST', body: JSON.stringify(data) }),
  updateShopping: (id, data) => request(`/shopping/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  toggleShopping: (id) => request(`/shopping/${id}/toggle`, { method: 'PATCH' }),
  deleteShopping: (id) => request(`/shopping/${id}`, { method: 'DELETE' }),
  clearPurchasedShopping: () => request('/shopping/clear-purchased', { method: 'POST' }),

  // Things
  getThings: () => request('/things'),
  addThing: (data) => request('/things', { method: 'POST', body: JSON.stringify(data) }),
  updateThing: (id, data) => request(`/things/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteThing: (id) => request(`/things/${id}`, { method: 'DELETE' }),

  // Reminders
  getReminders: () => request('/reminders'),
  addReminder: (data) => request('/reminders', { method: 'POST', body: JSON.stringify(data) }),
  updateReminder: (id, data) => request(`/reminders/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  toggleReminderComplete: (id) => request(`/reminders/${id}/complete`, { method: 'PATCH' }),
  snoozeReminder: (id, body) => request(`/reminders/${id}/snooze`, { method: 'PATCH', body: JSON.stringify(body) }),
  deleteReminder: (id) => request(`/reminders/${id}`, { method: 'DELETE' }),

  // Universal Search
  search: (query) => request(`/search?q=${encodeURIComponent(query)}`),

  // Settings
  getSettings: () => request('/settings'),
  updateSettings: (data) => request('/settings', { method: 'PUT', body: JSON.stringify(data) }),

  // Family
  getFamilyGroup: () => request('/family/group'),
  createFamilyGroup: (data) => request('/family/group/create', { method: 'POST', body: JSON.stringify(data) }),
  joinFamilyGroup: (data) => request('/family/group/join', { method: 'POST', body: JSON.stringify(data) }),
  leaveFamilyGroup: () => request('/family/group/leave', { method: 'POST' }),

  // Premium
  getPremiumStatus: () => request('/premium/status'),
  checkoutPremium: (data) => request('/premium/checkout', { method: 'POST', body: JSON.stringify(data) }),
  verifyGooglePlayToken: (data) => request('/premium/google-play-verify', { method: 'POST', body: JSON.stringify(data) }),
  verifyPremium: () => request('/premium/verify', { method: 'POST' }),

  // Suggestions
  getSuggestions: () => request('/suggestions'),

  // Legal
  getLegalDoc: (docType) => request(`/legal/${docType}`)
};
