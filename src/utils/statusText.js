const statusNames = {
  Open: 'Åpen',
  Pending: 'Ventende',
  Escalated: 'Eskalert',
  Closed: 'Avsluttet',
};

const priorityNames = {
  Low: 'Lav',
  Normal: 'Normal',
  High: 'Høy',
};

export function statusText(status) {
  return statusNames[status] || status || '';
}

export function priorityText(priority) {
  return priorityNames[priority] || priority || '';
}
