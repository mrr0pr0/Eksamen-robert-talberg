import { useEffect, useState } from 'react';
import { closeTicket, createTicket, getTickets, updateTicket } from '../api/ticketApi.js';
import { Message } from '../components/Message.jsx';
import { TicketForm } from '../components/TicketForm.jsx';
import { TicketTable } from '../components/TicketTable.jsx';

export function TicketsPage() {
  // Lagrer sakene og hvilken visning administratoren bruker.
  const [tickets, setTickets] = useState([]);
  const [viewMode, setViewMode] = useState('list');
  // Lagrer valgt sak og meldinger som vises på siden.
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [message, setMessage] = useState(null);
  // all viser hele listen. high ber API-et om bare High.
  const [filter, setFilter] = useState('all');

  // Henter sakene fra backend og legger dem i sidens tilstand.
  async function loadTickets(activeFilter = filter) {
    const priority = activeFilter === 'high' ? 'High' : undefined;
    setTickets(await getTickets(priority));
  }

  // Henter sakslisten første gang adminsiden åpnes.
  useEffect(() => {
    loadTickets().catch((error) => {
      setMessage({ text: error.message || 'Noe gikk galt. Prøv igjen.', type: 'error' });
    });
  }, []);

  // Utfører en handling, oppdaterer listen og viser resultatet.
  async function runAction(work, successText) {
    try {
      await work();
      await loadTickets();
      setMessage({ text: successText, type: 'success' });
      setViewMode('list');
      setSelectedTicket(null);
    } catch (error) {
      setMessage({ text: error.message || 'Noe gikk galt. Prøv igjen.', type: 'error' });
    }
  }

  // Spør om bekreftelse før saken avsluttes.
  function handleClose(id) {
    if (window.confirm('Er du sikker på at du vil avslutte denne saken?')) {
      runAction(() => closeTicket(id), 'Saken ble avsluttet.');
    }
  }

  // Oppretter en ny sak eller lagrer endringer på valgt sak.
  async function handleSave(data) {
    const editing = selectedTicket;
    await runAction(
      () => editing ? updateTicket(editing.id, data) : createTicket(data),
      editing ? 'Saken ble oppdatert.' : 'Saken ble opprettet.'
    );
  }

  // Bytter filter og henter listen på nytt med samme valg.
  function changeFilter(nextFilter) {
    setFilter(nextFilter);
    loadTickets(nextFilter).catch((error) => {
      setMessage({ text: error.message || 'Noe gikk galt. Prøv igjen.', type: 'error' });
    });
  }

  // Bytter til skjemaet og velger hvilken sak som skal redigeres.
  function showForm(ticket = null) {
    setSelectedTicket(ticket);
    setViewMode('form');
    setMessage(null);
  }

  return (
    <div className="layout">
      <main className="main">
        <header className="topbar">
          <h1>Saker</h1>
          <div className="tools">
            <a className="secondary-link" href="/">Tilbake</a>
            {viewMode === 'list' && (
              <>
                <button
                  className={filter === 'all' ? 'filter-active' : ''}
                  type="button"
                  onClick={() => changeFilter('all')}
                >
                  Alle saker
                </button>
                <button
                  className={filter === 'high' ? 'filter-active' : ''}
                  type="button"
                  onClick={() => changeFilter('high')}
                >
                  Høy prioritet
                </button>
                <button className="primary" type="button" onClick={() => showForm()}>
                  Ny sak
                </button>
              </>
            )}
          </div>
        </header>

        <div className="message-slot">
          {message && <Message text={message.text} type={message.type} />}
        </div>

        <section className="content">
          {viewMode === 'form' ? (
            <TicketForm
              ticket={selectedTicket}
              onSubmit={handleSave}
              onCancel={() => {
                setSelectedTicket(null);
                setViewMode('list');
              }}
            />
          ) : (
            <TicketTable
              tickets={tickets}
              onEdit={(id) => showForm(tickets.find((ticket) => ticket.id === id) || null)}
              onClose={handleClose}
            />
          )}
        </section>
      </main>
    </div>
  );
}
