// All HTTP fra nettleseren går gjennom denne filen. Frontend snakker aldri med MySQL.

async function request(url, options) {
  const response = await fetch(url, options);
  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.error || 'Noe gikk galt. Prøv igjen.');
  }

  return data;
}

export function getAdminSession() {
  return request('/api/auth/me');
}

export function loginAdmin(password) {
  return request('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ password }),
  });
}

export function getTickets() {
  return request('/api/tickets');
}

export function createTicket(ticketData) {
  return request('/api/tickets', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(ticketData),
  });
}

export function updateTicket(id, ticketData) {
  return request(`/api/tickets/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(ticketData),
  });
}

export function closeTicket(id) {
  return request(`/api/tickets/${id}/close`, { method: 'PUT' });
}
