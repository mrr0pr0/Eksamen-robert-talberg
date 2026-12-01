// All HTTP fra nettleseren går gjennom denne filen. Frontend snakker aldri med MySQL.

async function request(url, options) {
  const response = await fetch(url, options);
  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.error || 'Noe gikk galt. Prøv igjen.');
  }

  return data;
}

export function getTickets() {
  return request('/api/tickets');
}

export function getTicketById(id) {
  return request(`/api/tickets/${id}`);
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

export function escalateTicket(id) {
  return request(`/api/tickets/${id}/escalate`, { method: 'PUT' });
}
