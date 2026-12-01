import * as ticketRepository from '../repositories/ticketRepository.js';

const priorities = ['Low', 'Normal', 'High'];
const statuses = ['Open', 'Pending', 'Escalated', 'Closed'];

function readId(req) {
  const id = Number(req.params.id);

  if (!Number.isInteger(id) || id < 1) {
    return null;
  }

  return id;
}

function cleanText(value) {
  return typeof value === 'string' ? value.trim() : '';
}

function isValidEmail(email) {
  const at = email.indexOf('@');
  return at > 0 && at < email.length - 1 && !email.includes(' ');
}

function validateTicket(data, requireStatus) {
  if (!data.subject) return 'Emne er obligatorisk';
  if (!data.description) return 'Beskrivelse er obligatorisk';
  if (!data.customer_name) return 'Kundenavn er obligatorisk';
  if (!isValidEmail(data.customer_email)) return 'Ugyldig e-postadresse';
  if (!priorities.includes(data.priority)) return 'Ugyldig prioritet';
  if (requireStatus && !statuses.includes(data.status)) return 'Ugyldig status';
  return '';
}

function readTicket(body, requireStatus) {
  return {
    subject: cleanText(body.subject),
    description: cleanText(body.description),
    customer_name: cleanText(body.customer_name),
    customer_email: cleanText(body.customer_email),
    priority: cleanText(body.priority) || 'Normal',
    status: requireStatus ? cleanText(body.status) : '',
  };
}

async function requireTicket(id, res) {
  const ticket = await ticketRepository.findTicketById(id);

  if (!ticket) {
    res.status(404).json({ error: 'Saken ble ikke funnet' });
    return null;
  }

  return ticket;
}

export async function getAllTickets(req, res, next) {
  try {
    const tickets = await ticketRepository.findAllTickets();
    res.json(tickets);
  } catch (error) {
    next(error);
  }
}

export async function getTicketById(req, res, next) {
  try {
    const id = readId(req);

    if (!id) {
      res.status(400).json({ error: 'Ugyldig saksnummer' });
      return;
    }

    const ticket = await requireTicket(id, res);
    if (!ticket) return;

    res.json(ticket);
  } catch (error) {
    next(error);
  }
}

export async function createTicket(req, res, next) {
  try {
    const data = readTicket(req.body, false);
    const error = validateTicket(data, false);

    if (error) {
      res.status(400).json({ error });
      return;
    }

    const result = await ticketRepository.createTicket(data);
    const ticket = await ticketRepository.findTicketById(result.insertId);
    res.status(201).json(ticket);
  } catch (error) {
    next(error);
  }
}

export async function updateTicket(req, res, next) {
  try {
    const id = readId(req);

    if (!id) {
      res.status(400).json({ error: 'Ugyldig saksnummer' });
      return;
    }

    const existing = await requireTicket(id, res);
    if (!existing) return;

    const data = readTicket(req.body, true);
    const error = validateTicket(data, true);

    if (error) {
      res.status(400).json({ error });
      return;
    }

    await ticketRepository.updateTicket(id, data);
    const ticket = await ticketRepository.findTicketById(id);
    res.json(ticket);
  } catch (error) {
    next(error);
  }
}

export async function escalateTicket(req, res, next) {
  try {
    const id = readId(req);

    if (!id) {
      res.status(400).json({ error: 'Ugyldig saksnummer' });
      return;
    }

    const existing = await requireTicket(id, res);
    if (!existing) return;

    await ticketRepository.escalateTicket(id);
    const ticket = await ticketRepository.findTicketById(id);
    res.json(ticket);
  } catch (error) {
    next(error);
  }
}

export async function closeTicket(req, res, next) {
  try {
    const id = readId(req);

    if (!id) {
      res.status(400).json({ error: 'Ugyldig saksnummer' });
      return;
    }

    const existing = await requireTicket(id, res);
    if (!existing) return;

    await ticketRepository.closeTicket(id);
    const ticket = await ticketRepository.findTicketById(id);
    res.json(ticket);
  } catch (error) {
    next(error);
  }
}
