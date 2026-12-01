import {
  createTicket,
  escalateTicket,
  getTickets,
  closeTicket,
  updateTicket,
} from '../api/ticketApi.js';
import { showMessage } from '../components/Message.jsx';
import { createSidebar } from '../components/Sidebar.jsx';
import { createTicketDetails } from '../components/TicketDetails.jsx';
import { createTicketForm } from '../components/TicketForm.jsx';
import { createTicketTable } from '../components/TicketTable.jsx';

export function mountTicketsPage(root) {
  const state = {
    tickets: [],
    activeFilter: null,
    searchText: '',
    viewMode: 'list',
    selectedTicket: null,
    message: null,
  };

  function visibleTickets() {
    const query = state.searchText.trim().toLowerCase();

    return state.tickets.filter((ticket) => {
      if (state.activeFilter && ticket.status !== state.activeFilter) return false;
      if (!query) return true;

      const text = [ticket.id, ticket.subject, ticket.customer_name, ticket.customer_email]
        .join(' ')
        .toLowerCase();

      return text.includes(query);
    });
  }

  function findTicket(id) {
    return state.tickets.find((ticket) => ticket.id === id) || null;
  }

  async function loadTickets() {
    state.tickets = await getTickets();

    if (state.selectedTicket) {
      state.selectedTicket = findTicket(state.selectedTicket.id);
    }
  }

  function setMessage(text, type) {
    state.message = text ? { text, type } : null;
  }

  async function runAction(work, successText) {
    try {
      await work();
      await loadTickets();
      setMessage(successText, 'success');
    } catch (error) {
      const text = error.message || 'Noe gikk galt. Prøv igjen.';
      setMessage(text, 'error');

      // Behold skjemaet når lagring feiler, så brukeren ikke mister det som er skrevet inn.
      const slot = root.querySelector('.message-slot');
      if (state.viewMode === 'form' && slot) {
        showMessage(slot, text, 'error');
        return;
      }
    }

    render();
  }

  function askClose(id) {
    if (!window.confirm('Er du sikker på at du vil avslutte denne saken?')) return;
    runAction(() => closeTicket(id), 'Saken ble avsluttet.');
  }

  function askEscalate(id) {
    if (!window.confirm('Er du sikker på at du vil eskalere denne saken?')) return;
    runAction(() => escalateTicket(id), 'Saken ble eskalert.');
  }

  function openTicket(id) {
    state.selectedTicket = findTicket(id);
    state.viewMode = 'details';
    setMessage('', '');
    render();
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

        await runAction(async () => {
          if (editing) {
            await updateTicket(editing.id, data);
          } else {
            await createTicket(data);
          }
          state.viewMode = 'list';
          state.selectedTicket = null;
        }, editing ? 'Saken ble oppdatert.' : 'Saken ble opprettet.');
      }, showList);
    }

    if (state.viewMode === 'details' && state.selectedTicket) {
      return createTicketDetails(state.selectedTicket, {
        onBack: showList,
        onEdit: editTicket,
        onClose: askClose,
        onEscalate: askEscalate,
      });
    }

    return createTicketTable(visibleTickets(), {
      onView: openTicket,
      onEdit: editTicket,
      onClose: askClose,
      onEscalate: askEscalate,
    });
  }

  function render() {
    const searchWasFocused = document.activeElement?.id === 'ticket-search';
    const cursor = searchWasFocused ? document.activeElement.selectionStart : null;

    const layout = document.createElement('div');
    layout.className = 'layout';
    layout.append(createSidebar(state.tickets, state.activeFilter, (statusKey) => {
      state.activeFilter = statusKey;
      state.viewMode = 'list';
      render();
    }));

    const main = document.createElement('main');
    main.className = 'main';

    const header = document.createElement('header');
    header.className = 'topbar';

    const heading = document.createElement('h1');
    heading.textContent = 'Saker';

    const tools = document.createElement('div');
    tools.className = 'tools';

    if (state.viewMode === 'list') {
      const search = document.createElement('input');
      search.id = 'ticket-search';
      search.type = 'search';
      search.placeholder = 'Søk etter sak…';
      search.value = state.searchText;
      search.addEventListener('input', () => {
        state.searchText = search.value;
        render();
      });

      const createButton = document.createElement('button');
      createButton.type = 'button';
      createButton.className = 'primary';
      createButton.textContent = 'Ny sak';
      createButton.addEventListener('click', () => {
        state.selectedTicket = null;
        state.viewMode = 'form';
        setMessage('', '');
        render();
      });

      tools.append(search, createButton);
    }

    header.append(heading, tools);

    const message = document.createElement('div');
    message.className = 'message-slot';
    if (state.message) {
      showMessage(message, state.message.text, state.message.type);
    }

    const content = document.createElement('section');
    content.className = 'content';
    content.append(renderContent());

    main.append(header, message, content);
    layout.append(main);
    root.replaceChildren(layout);

    if (searchWasFocused) {
      const search = document.querySelector('#ticket-search');
      search?.focus();
      if (cursor !== null) search?.setSelectionRange(cursor, cursor);
    }
  }

  render();

  loadTickets()
    .then(render)
    .catch((error) => {
      setMessage(error.message || 'Noe gikk galt. Prøv igjen.', 'error');
      render();
    });
}
