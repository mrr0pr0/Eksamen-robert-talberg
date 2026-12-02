import { Router } from 'express';
import {
  closeTicket,
  createTicket,
  getAllTickets,
  getTicketById,
  updateTicket,
} from '../controllers/ticketController.js';
import { requireAdminRole } from '../middleware/ipRole.js';

const router = Router();

// POST er åpen for begge roller; de øvrige rutene krever admin-rolle.
router.get('/', requireAdminRole, getAllTickets); // får alle saker
router.get('/:id', requireAdminRole, getTicketById); // får saken med det angitte saksnummeret
router.post('/', createTicket); // oppretter en ny sak
router.put('/:id/close', requireAdminRole, closeTicket); // lukker en sak
router.put('/:id', requireAdminRole, updateTicket); // oppdaterer en sak

export default router; // eksporter router
