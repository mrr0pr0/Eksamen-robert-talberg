const names = {
  Open: 'Åpen',
  Closed: 'Avsluttet',
};

export function statusText(status) {
  return names[status] || status || '';
}
