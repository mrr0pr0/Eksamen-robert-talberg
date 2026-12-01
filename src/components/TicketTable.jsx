import { formatDate } from '../utils/formatDate.js';
import { statusText } from '../utils/statusText.js';

function actionButton(label, onClick, disabled = false) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'action';
  button.textContent = label;
  button.disabled = disabled;
  if (!disabled) button.addEventListener('click', onClick);
  return button;
}

export function createTicketTable(tickets, handlers) {
  const wrapper = document.createElement('div');
  wrapper.className = 'table-wrap';

  if (tickets.length === 0) {
    const empty = document.createElement('p');
    empty.className = 'empty';
    empty.textContent = 'Ingen saker funnet.';
    wrapper.append(empty);
    return wrapper;
  }

  const table = document.createElement('table');
  table.innerHTML = `
    <thead><tr>
      <th>ID</th><th>Emne</th><th>Kunde</th><th>E-post</th>
      <th>Status</th><th>Opprettet</th><th>Handlinger</th>
    </tr></thead>`;

  const body = document.createElement('tbody');
  for (const ticket of tickets) {
    const row = document.createElement('tr');

    for (const value of [ticket.id, ticket.subject, ticket.customer_name, ticket.customer_email]) {
      const cell = document.createElement('td');
      cell.textContent = String(value ?? '');
      row.append(cell);
    }

    const statusCell = document.createElement('td');
    const pill = document.createElement('span');
    pill.className = `pill pill-${ticket.status.toLowerCase()}`;
    pill.textContent = statusText(ticket.status);
    statusCell.append(pill);
    row.append(statusCell);

    const createdCell = document.createElement('td');
    createdCell.textContent = formatDate(ticket.created_at);
    row.append(createdCell);

    const actions = document.createElement('td');
    actions.className = 'actions';
    actions.append(
      actionButton('Rediger', () => handlers.onEdit(ticket.id)),
      actionButton('Avslutt sak', () => handlers.onClose(ticket.id), ticket.status === 'Closed')
    );
    row.append(actions);
    body.append(row);
  }

  table.append(body);
  wrapper.append(table);
  return wrapper;
}
