import * as ticketRepository from '../repositories/ticketRepository.js';

const statuses = ['Open', 'Closed']; // statuser for saker
const priorities = ['Low', 'Medium', 'High', 'TOP']; // prioriteter som kan lagres i databasen

function readId(req) { // får saksnummeret fra requesten
  const id = Number(req.params.id);
  return Number.isInteger(id) && id > 0 ? id : null;
} // returnerer saksnummeret hvis det er gyldig, ellers returnerer null

function cleanText(value) {
  return typeof value === 'string' ? value.trim() : ''; // returnerer teksten hvis den er en string, ellers returnerer tom string
}

function isValidEmail(email) {
  return typeof email === 'string' && email.split('@').length === 2;
} // returnerer true hvis e-postadressen er gyldig, ellers returnerer false


function readTicket(body) { // får saken fra requesten
  return {
    subject: cleanText(body.subject), // får emnet fra requesten
    description: cleanText(body.description), // får beskrivelsen fra requesten
    customer_name: cleanText(body.customer_name),
    customer_email: cleanText(body.customer_email), // får e-postadressen fra requesten
    // Nye saker uten valgt prioritet får Medium, samme standard som i databasen.
    priority: cleanText(body.priority) || 'Medium',
    status: cleanText(body.status) || 'Open',
  }; // returnerer saken hvis den er gyldig, ellers returnerer null
}

function validateTicket(data) { // sjekker om saken er gyldig
  if (!data.subject) return 'Emne er obligatorisk'; // returnerer en feilmelding hvis emnet ikke er satt
  if (!data.description) return 'Beskrivelse er obligatorisk'; // returnerer en feilmelding hvis beskrivelsen ikke er satt
  if (!data.customer_name) return 'Kundenavn er obligatorisk'; // returnerer en feilmelding hvis kundenavnet ikke er satt
  if (!isValidEmail(data.customer_email)) return 'Ugyldig e-postadresse'; // returnerer en feilmelding hvis e-postadressen ikke er gyldig
  if (!priorities.includes(data.priority)) return 'Ugyldig prioritet';
  if (!statuses.includes(data.status)) return 'Ugyldig status'; // returnerer en feilmelding hvis statusen ikke er gyldig
  return '';
}

async function requireTicket(id, res) { // sjekker om saken finnes
  const ticket = await ticketRepository.findTicketById(id);

  if (!ticket) {
    res.status(404).json({ error: 'Saken ble ikke funnet' }); // returnerer en feilmelding hvis saken ikke finnes
    return null;
  }

  return ticket; // returnerer saken hvis den finnes
} // sjekker om saken finnes

export async function getAllTickets(req, res, next) { // får alle saker
  try {
    // Tom parameter betyr alle saker. Ugyldig verdi stoppes før SQL-spørringen.
    const priority = cleanText(req.query.priority);
    if (priority && !priorities.includes(priority)) {
      res.status(400).json({ error: 'Ugyldig prioritet' });
      return;
    }

    res.json(await ticketRepository.findAllTickets(priority || undefined));
  } catch (error) {
    next(error);
  }
} // får alle saker

export async function getTicketById(req, res, next) { // får saken med det angitte saksnummeret
  try {
    const id = readId(req); // får saksnummeret fra requesten
    if (!id) { // returnerer en feilmelding hvis saksnummeret ikke er gyldig
      res.status(400).json({ error: 'Ugyldig saksnummer' }); // returnerer en feilmelding hvis saksnummeret ikke er gyldig
      return;
    }

    const ticket = await requireTicket(id, res); // sjekker om saken finnes  
    if (ticket) res.json(ticket); // returnerer saken hvis den finnes
  } catch (error) {
    next(error); // returnerer en feilmelding hvis det oppstod en feil
  }
} // får saken med det angitte saksnummeret

export async function createTicket(req, res, next) { // oppretter en ny sak
  try {
    const data = readTicket(req.body); // får saken fra requesten
    const error = validateTicket(data); // sjekker om saken er gyldig

    if (error) {
      res.status(400).json({ error }); // returnerer en feilmelding hvis saken ikke er gyldig
      return;
    }

    const result = await ticketRepository.createTicket(data); // oppretter en ny sak
    res.status(201).json(await ticketRepository.findTicketById(result.insertId)); // returnerer saken hvis den er opprettet
  } catch (error) {
    next(error); // returnerer en feilmelding hvis det oppstod en feil
  }
} // oppretter en ny sak

export async function updateTicket(req, res, next) {
  try {
    const id = readId(req); // får saksnummeret fra requesten
    if (!id) {
      res.status(400).json({ error: 'Ugyldig saksnummer' }); // returnerer en feilmelding hvis saksnummeret ikke er gyldig
      return;
    }

    const existing = await requireTicket(id, res); // sjekker om saken finnes
    if (!existing) return; // returnerer en feilmelding hvis saken ikke finnes

    const data = readTicket(req.body); // får saken fra requesten
    const error = validateTicket(data); // sjekker om saken er gyldig
    if (error) {
      res.status(400).json({ error }); // returnerer en feilmelding hvis saken ikke er gyldig
      return;
    }

    await ticketRepository.updateTicket(id, data); // oppdaterer saken
    res.json(await ticketRepository.findTicketById(id)); // returnerer saken hvis den er oppdatert
  } catch (error) {
    next(error); // returnerer en feilmelding hvis det oppstod en feil
  }
}

export async function closeTicket(req, res, next) { // lukker en sak
  try {
    const id = readId(req); // får saksnummeret fra requesten
    if (!id) {
      res.status(400).json({ error: 'Ugyldig saksnummer' }); // returnerer en feilmelding hvis saksnummeret ikke er gyldig
      return;
    }

    const existing = await requireTicket(id, res); // sjekker om saken finnes
    if (!existing) return; // returnerer en feilmelding hvis saken ikke finnes

    await ticketRepository.closeTicket(id); // lukker saken
    res.json(await ticketRepository.findTicketById(id)); // returnerer saken hvis den er lukket
  } catch (error) {
    next(error); // returnerer en feilmelding hvis det oppstod en feil
  }
} // lukker en sak
