import { formatDate } from '../utils/formatDate.js';
import { statusText } from '../utils/statusText.js';

export function TicketTable({ tickets, onEdit, onClose }) {
  if (tickets.length === 0) {
    return <p className="empty">Ingen saker funnet.</p>;
  }

  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            <th>ID</th>
            <th>Emne</th>
            <th>Kunde</th>
            <th>E-post</th>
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
                <span className={`pill pill-${ticket.status.toLowerCase()}`}>
                  {statusText(ticket.status)}
                </span>
              </td>
              <td>{formatDate(ticket.created_at)}</td>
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
