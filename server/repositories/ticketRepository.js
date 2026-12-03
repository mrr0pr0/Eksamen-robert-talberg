import { pool } from '../database/db.js';

// Feltene som hentes når en sak leses fra databasen.
const ticketColumns = `
  id, subject, description, customer_name, customer_email,
  priority, status, created_at, updated_at, closed_at
`;

// Henter alle saker, eller bare én prioritet når filteret er satt.
// Filteret tar med både åpne og avsluttede saker.
export async function findAllTickets(priority) {
  if (priority) {
    const [rows] = await pool.execute(
      `SELECT ${ticketColumns} FROM tickets WHERE priority = ? ORDER BY created_at DESC`,
      [priority]
    );
    return rows;
  }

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
    `INSERT INTO tickets (subject, description, customer_name, customer_email, priority)
     VALUES (?, ?, ?, ?, ?)`,
    [data.subject, data.description, data.customer_name, data.customer_email, data.priority]
  );
  return result;
}

// Oppdaterer feltene på en eksisterende sak.
export async function updateTicket(id, data) {
  const [result] = await pool.execute(
    `UPDATE tickets
     SET subject = ?, description = ?, customer_name = ?, customer_email = ?, priority = ?, status = ?
     WHERE id = ?`,
    [data.subject, data.description, data.customer_name, data.customer_email, data.priority, data.status, id]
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
