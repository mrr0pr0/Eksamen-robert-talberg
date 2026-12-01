import { Router } from 'express';
import {
  closeTicket,
  createTicket,
  getAllTickets,
  getTicketById,
  updateTicket,
} from '../controllers/ticketController.js';
import { requireAdmin } from '../middleware/adminAuth.js';

const router = Router();

router.get('/', requireAdmin, getAllTickets);
router.get('/:id', requireAdmin, getTicketById);
router.post('/', createTicket);
router.put('/:id/close', requireAdmin, closeTicket);
router.put('/:id', requireAdmin, updateTicket);

export default router;
