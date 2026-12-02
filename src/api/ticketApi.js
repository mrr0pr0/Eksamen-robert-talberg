// All HTTP fra nettleseren går gjennom denne filen. Frontend snakker aldri med MySQL.

async function request(url, options) {
  const response = await fetch(url, options);
  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.error || 'Noe gikk galt. Prøv igjen.');
  }

  return data;
}

// Henter rollen som klientens IP-adresse har i backend.
export function getRole() {
  return request('/api/me');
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
