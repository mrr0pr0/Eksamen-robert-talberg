import { formatDate } from '../utils/formatDate.js';
import { priorityText } from '../utils/priorityText.js';
import { statusText } from '../utils/statusText.js';

export function TicketTable({ tickets, onEdit, onClose }) {
  // Viser en beskjed hvis det ikke finnes saker å vise.
  if (tickets.length === 0) {
    return <p className="empty">Ingen saker funnet.</p>;
  }

  // Lager én rad i tabellen for hver sak.
  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            <th>ID</th>
            <th>Emne</th>
            <th>Kunde</th>
            <th>E-post</th>
            <th>Prioritet</th>
            <th>Status</th>
            <th>Opprettet</th>
            <th>Handlinger</th>
          </tr>
        </thead>
        <tbody>
          {tickets.map((ticket) => (
            <tr key={ticket.id}>
              <td>{ticket.id}</td>
              <td>{ticket.subject}</td>
              <td>{ticket.customer_name}</td>
              <td>{ticket.customer_email}</td>
              <td>
                {/* Databasen lagrer Low/Medium/High. Teksten vises på norsk. */}
                <span className={`pill pill-${ticket.priority.toLowerCase()}`}>
                  {priorityText(ticket.priority)}
                </span>
              </td>
              <td>
                {/* Viser statusen på norsk og bruker statusen til å velge stil. */}
                <span className={`pill pill-${ticket.status.toLowerCase()}`}>
                  {statusText(ticket.status)}
                </span>
              </td>
              <td>{formatDate(ticket.created_at)}</td>
              {/* Knappene ber siden om å redigere eller avslutte saken. */}
              <td className="actions">
                <button className="action" type="button" onClick={() => onEdit(ticket.id)}>
                  Rediger
                </button>
                <button
                  className="action"
                  type="button"
                  disabled={ticket.status === 'Closed'}
                  onClick={() => onClose(ticket.id)}
                >
                  Avslutt sak
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
