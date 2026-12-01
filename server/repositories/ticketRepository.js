import { pool } from '../database/db.js';

const ticketColumns = `
  id, subject, description, customer_name, customer_email,
  priority, status, created_at, updated_at, escalated_at, closed_at
`;

export async function findAllTickets() {
  const [rows] = await pool.execute(
    `SELECT ${ticketColumns} FROM tickets ORDER BY created_at DESC`
  );

  return rows;
}

export async function findTicketById(id) {
  const [rows] = await pool.execute(
    `SELECT ${ticketColumns} FROM tickets WHERE id = ?`,
    [id]
  );

  return rows[0] || null;
}

export async function createTicket(data) {
  const [result] = await pool.execute(
    `INSERT INTO tickets (subject, description, customer_name, customer_email, priority)
     VALUES (?, ?, ?, ?, ?)`,
    [
      data.subject,
      data.description,
      data.customer_name,
      data.customer_email,
      data.priority,
    ]
  );

  return result;
}

export async function updateTicket(id, data) {
  const [result] = await pool.execute(
    `UPDATE tickets
     SET subject = ?, description = ?, customer_name = ?, customer_email = ?, priority = ?, status = ?
     WHERE id = ?`,
    [
      data.subject,
      data.description,
      data.customer_name,
      data.customer_email,
      data.priority,
      data.status,
      id,
    ]
  );

  return result;
}

export async function escalateTicket(id) {
  const [result] = await pool.execute(
    `UPDATE tickets
     SET priority = 'High', status = 'Escalated', escalated_at = NOW()
     WHERE id = ?`,
    [id]
  );

  return result;
}

export async function closeTicket(id) {
  const [result] = await pool.execute(
    `UPDATE tickets
     SET status = 'Closed', closed_at = NOW()
     WHERE id = ?`,
    [id]
  );

  return result;
}
