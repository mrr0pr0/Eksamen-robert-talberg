import { formatDate } from '../utils/formatDate.js';
import { priorityText, statusText } from '../utils/statusText.js';

function row(label, value) {
  const line = document.createElement('p');
  const name = document.createElement('strong');
  name.textContent = `${label}: `;
  line.append(name, document.createTextNode(value || '–'));
  return line;
}

function button(label, className, onClick) {
  const element = document.createElement('button');
  element.type = 'button';
  element.className = className;
  element.textContent = label;
  element.addEventListener('click', onClick);
  return element;
}

export function createTicketDetails(ticket, handlers) {
  const card = document.createElement('article');
  card.className = 'card';

  const title = document.createElement('h2');
  title.textContent = ticket.subject;

  const status = document.createElement('p');
  const pill = document.createElement('span');
  pill.className = `pill pill-${ticket.status.toLowerCase()}`;
  pill.textContent = statusText(ticket.status);
  status.append(pill);

  card.append(
    title,
    status,
    row('ID', String(ticket.id)),
    row('Beskrivelse', ticket.description),
    row('Kunde', ticket.customer_name),
    row('E-post', ticket.customer_email),
    row('Prioritet', priorityText(ticket.priority)),
    row('Opprettet', formatDate(ticket.created_at)),
    row('Oppdatert', formatDate(ticket.updated_at)),
    row('Eskalert', formatDate(ticket.escalated_at)),
    row('Avsluttet', formatDate(ticket.closed_at))
  );

  const actions = document.createElement('div');
  actions.className = 'form-actions';
  actions.append(button('Tilbake', '', handlers.onBack));
  actions.append(button('Rediger', '', () => handlers.onEdit(ticket.id)));

  if (ticket.status !== 'Closed') {
    actions.append(button('Avslutt sak', '', () => handlers.onClose(ticket.id)));
  }

  if (ticket.status !== 'Closed' && ticket.status !== 'Escalated') {
    actions.append(button('Eskaler sak', 'danger', () => handlers.onEscalate(ticket.id)));
  }

  card.append(actions);
  return card;
}
