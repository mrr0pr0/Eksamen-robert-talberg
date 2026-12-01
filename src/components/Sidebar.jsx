const filters = [
  { key: null, label: 'Alle' },
  { key: 'Open', label: 'Åpne' },
  { key: 'Pending', label: 'Ventende' },
  { key: 'Escalated', label: 'Eskalerte' },
  { key: 'Closed', label: 'Avsluttede' },
];

function countFor(tickets, key) {
  if (!key) return tickets.length;
  return tickets.filter((ticket) => ticket.status === key).length;
}

export function createSidebar(tickets, activeFilter, onFilterChange) {
  const aside = document.createElement('aside');
  aside.className = 'sidebar';

  const title = document.createElement('p');
  title.className = 'brand';
  title.textContent = 'GrønnBank';
  aside.append(title);

  const nav = document.createElement('nav');
  nav.className = 'filters';

  for (const filter of filters) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = filter.key === activeFilter ? 'filter active' : 'filter';

    const label = document.createElement('span');
    label.textContent = filter.label;

    const count = document.createElement('span');
    count.className = 'count';
    count.textContent = String(countFor(tickets, filter.key));

    button.append(label, count);
    button.addEventListener('click', () => onFilterChange(filter.key));
    nav.append(button);
  }

  aside.append(nav);
  return aside;
}
