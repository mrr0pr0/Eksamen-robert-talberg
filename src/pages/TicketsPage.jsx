import { closeTicket, createTicket, getTickets, updateTicket } from '../api/ticketApi.js';
import { showMessage } from '../components/Message.jsx';
import { createTicketForm } from '../components/TicketForm.jsx';
import { createTicketTable } from '../components/TicketTable.jsx';

export function mountTicketsPage(root) {
  const state = { tickets: [], viewMode: 'list', selectedTicket: null, message: null };

  function findTicket(id) {
    return state.tickets.find((ticket) => ticket.id === id) || null;
  }

  async function loadTickets() {
    state.tickets = await getTickets();
  }

  function setMessage(text, type) {
    state.message = text ? { text, type } : null;
  }

  async function runAction(work, successText) {
    try {
      await work();
      await loadTickets();
      setMessage(successText, 'success');
      state.viewMode = 'list';
      state.selectedTicket = null;
    } catch (error) {
      setMessage(error.message || 'Noe gikk galt. Prøv igjen.', 'error');
    }
    render();
  }

  function askClose(id) {
    if (window.confirm('Er du sikker på at du vil avslutte denne saken?')) {
      runAction(() => closeTicket(id), 'Saken ble avsluttet.');
    }
  }

  function editTicket(id) {
    state.selectedTicket = findTicket(id);
    state.viewMode = 'form';
    setMessage('', '');
    render();
  }

  function showList() {
    state.viewMode = 'list';
    state.selectedTicket = null;
    render();
  }

  function renderContent() {
    if (state.viewMode === 'form') {
      return createTicketForm(state.selectedTicket, async (data) => {
        const editing = state.selectedTicket;
        await runAction(
          () => editing ? updateTicket(editing.id, data) : createTicket(data),
          editing ? 'Saken ble oppdatert.' : 'Saken ble opprettet.'
        );
      }, showList);
    }

    return createTicketTable(state.tickets, { onEdit: editTicket, onClose: askClose });
  }

  function render() {
    const layout = document.createElement('div');
    layout.className = 'layout';

    const main = document.createElement('main');
    main.className = 'main';

    const header = document.createElement('header');
    header.className = 'topbar';

    const heading = document.createElement('h1');
    heading.textContent = 'Saker';

    const newButton = document.createElement('button');
    newButton.type = 'button';
    newButton.className = 'primary';
    newButton.textContent = 'Ny sak';
    newButton.addEventListener('click', () => {
      state.selectedTicket = null;
      state.viewMode = 'form';
      setMessage('', '');
      render();
    });

    const tools = document.createElement('div');
    tools.className = 'tools';
    if (state.viewMode === 'list') tools.append(newButton);
    header.append(heading, tools);

    const message = document.createElement('div');
    message.className = 'message-slot';
    if (state.message) showMessage(message, state.message.text, state.message.type);

    const content = document.createElement('section');
    content.className = 'content';
    content.append(renderContent());

    main.append(header, message, content);
    layout.append(main);
    root.replaceChildren(layout);
  }

  render();
  loadTickets()
    .then(render)
    .catch((error) => {
      setMessage(error.message || 'Noe gikk galt. Prøv igjen.', 'error');
      render();
    });
}
