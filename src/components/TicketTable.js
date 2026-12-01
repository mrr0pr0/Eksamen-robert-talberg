import { formatDate } from '../utils/formatDate.js';
import { priorityText, statusText } from '../utils/statusText.js';

function actionButton(label, onClick, disabled) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'action';
  button.textContent = label;
  button.disabled = disabled;
  if (!disabled) {
    button.addEventListener('click', onClick);
  }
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
  const head = document.createElement('thead');
  const headRow = document.createElement('tr');

  for (const label of ['ID', 'Emne', 'Kunde', 'E-post', 'Prioritet', 'Status', 'Opprettet', 'Handlinger']) {
    const cell = document.createElement('th');
    cell.textContent = label;
    headRow.append(cell);
  }

  head.append(headRow);
  table.append(head);

  const body = document.createElement('tbody');

  for (const ticket of tickets) {
    const row = document.createElement('tr');
    if (ticket.status === 'Escalated') {
      row.className = 'row-escalated';
    }

    const values = [
      ticket.id,
      ticket.subject,
      ticket.customer_name,
      ticket.customer_email,
      priorityText(ticket.priority),
    ];

    for (const value of values) {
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
    const closed = ticket.status === 'Closed';
    const escalated = ticket.status === 'Escalated';

    actions.append(
      actionButton('Vis', () => handlers.onView(ticket.id)),
      actionButton('Rediger', () => handlers.onEdit(ticket.id)),
      actionButton('Avslutt sak', () => handlers.onClose(ticket.id), closed),
      actionButton('Eskaler sak', () => handlers.onEscalate(ticket.id), closed || escalated)
    );
    row.append(actions);
    body.append(row);
  }

  table.append(body);
  wrapper.append(table);
  return wrapper;
}
