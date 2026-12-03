// All HTTP fra nettleseren går gjennom denne filen. Frontend snakker aldri med MySQL.

async function request(url, options) { // sender en HTTP-forespørsel til backend
  const response = await fetch(url, options);
  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.error || 'Noe gikk galt. Prøv igjen.'); // kaster en feil hvis responsen ikke er OK
  }

  return data; // returnerer dataen fra responsen
}

// Henter rollen som klientens IP-adresse har i backend.
export function getRole() {
  return request('/api/me'); // returnerer rollen til klienten
}

// priority er valgfri. Med High blir kallet /api/tickets?priority=High.
export function getTickets(priority) {
  const query = priority ? `?priority=${priority}` : '';
  return request(`/api/tickets${query}`);
}

export function createTicket(ticketData) {
  return request('/api/tickets', { // oppretter en ny sak
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(ticketData),
  }); // returnerer saken hvis den er opprettet
}

export function updateTicket(id, ticketData) {
  return request(`/api/tickets/${id}`, { // oppdaterer en sak
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(ticketData),
  }); // returnerer saken hvis den er oppdatert
} // oppdaterer en sak

export function closeTicket(id) {
  return request(`/api/tickets/${id}/close`, { method: 'PUT' }); // lukker en sak
} // lukker en sak
