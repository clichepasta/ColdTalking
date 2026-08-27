const BASE_URL = '/api';

async function request(path, options = {}) {
  const res = await fetch(`${BASE_URL}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || 'Request failed');
  }
  return data;
}

export const api = {
  sendCampaign: (payload) =>
    request('/campaigns/send', { method: 'POST', body: JSON.stringify(payload) }),
  sendTestEmail: (payload) =>
    request('/campaigns/test-email', { method: 'POST', body: JSON.stringify(payload) }),
  getCampaigns: () => request('/campaigns'),
  getCampaign: (id) => request(`/campaigns/${id}`),
  getCampaignRecipients: (id) => request(`/campaigns/${id}/recipients`),
};
