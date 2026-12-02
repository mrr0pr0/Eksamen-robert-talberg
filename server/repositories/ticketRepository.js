import { pool } from '../database/db.js';

// Feltene som hentes når en sak leses fra databasen.
const ticketColumns = `
  id, subject, description, customer_name, customer_email,
  status, created_at, updated_at, closed_at
`;

// Henter alle saker, sortert med den nyeste først.
export async function findAllTickets() {
  const [rows] = await pool.execute(
    `SELECT ${ticketColumns} FROM tickets ORDER BY created_at DESC`
  );
  return rows;
}

// Henter én sak basert på saksnummeret.
export async function findTicketById(id) {
  const [rows] = await pool.execute(
    `SELECT ${ticketColumns} FROM tickets WHERE id = ?`,
    [id]
  );
  return rows[0] || null;
}

// Lagrer en ny sak i databasen. Spørsmålstegnene erstattes trygt med verdiene.
export async function createTicket(data) {
  const [result] = await pool.execute(
    `INSERT INTO tickets (subject, description, customer_name, customer_email)
     VALUES (?, ?, ?, ?)`,
    [data.subject, data.description, data.customer_name, data.customer_email]
  );
  return result;
}

// Oppdaterer feltene på en eksisterende sak.
export async function updateTicket(id, data) {
  const [result] = await pool.execute(
    `UPDATE tickets
     SET subject = ?, description = ?, customer_name = ?, customer_email = ?, status = ?
     WHERE id = ?`,
    [data.subject, data.description, data.customer_name, data.customer_email, data.status, id]
  );
  return result;
}

// Setter saken til avsluttet og lagrer tidspunktet.
export async function closeTicket(id) {
  const [result] = await pool.execute(
    `UPDATE tickets SET status = 'Closed', closed_at = NOW() WHERE id = ?`,
    [id]
  );
  return result;
}
