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
router.get('/', requireAdminRole, getAllTickets);
router.get('/:id', requireAdminRole, getTicketById);
router.post('/', createTicket);
router.put('/:id/close', requireAdminRole, closeTicket);
router.put('/:id', requireAdminRole, updateTicket);

export default router;
