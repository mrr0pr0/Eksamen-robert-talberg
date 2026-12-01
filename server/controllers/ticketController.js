import * as ticketRepository from '../repositories/ticketRepository.js';

const statuses = ['Open', 'Closed'];

function readId(req) {
  const id = Number(req.params.id);
  return Number.isInteger(id) && id > 0 ? id : null;
}

function cleanText(value) {
  return typeof value === 'string' ? value.trim() : '';
}

function isValidEmail(email) {
  const at = email.indexOf('@');
  return at > 0 && at < email.length - 1 && !email.includes(' ');
}

function readTicket(body) {
  return {
    subject: cleanText(body.subject),
    description: cleanText(body.description),
    customer_name: cleanText(body.customer_name),
    customer_email: cleanText(body.customer_email),
    status: cleanText(body.status) || 'Open',
  };
}

function validateTicket(data) {
  if (!data.subject) return 'Emne er obligatorisk';
  if (!data.description) return 'Beskrivelse er obligatorisk';
  if (!data.customer_name) return 'Kundenavn er obligatorisk';
  if (!isValidEmail(data.customer_email)) return 'Ugyldig e-postadresse';
  if (!statuses.includes(data.status)) return 'Ugyldig status';
  return '';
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
    res.json(await ticketRepository.findAllTickets());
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
    if (ticket) res.json(ticket);
  } catch (error) {
    next(error);
  }
}

export async function createTicket(req, res, next) {
  try {
    const data = readTicket(req.body);
    const error = validateTicket(data);

    if (error) {
      res.status(400).json({ error });
      return;
    }

    const result = await ticketRepository.createTicket(data);
    res.status(201).json(await ticketRepository.findTicketById(result.insertId));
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

    const data = readTicket(req.body);
    const error = validateTicket(data);
    if (error) {
      res.status(400).json({ error });
      return;
    }

    await ticketRepository.updateTicket(id, data);
    res.json(await ticketRepository.findTicketById(id));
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
    res.json(await ticketRepository.findTicketById(id));
  } catch (error) {
    next(error);
  }
}
