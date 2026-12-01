import { Router } from 'express';
import {
  closeTicket,
  createTicket,
  escalateTicket,
  getAllTickets,
  getTicketById,
  updateTicket,
} from '../controllers/ticketController.js';

const router = Router();

router.get('/', getAllTickets);
router.get('/:id', getTicketById);
router.post('/', createTicket);
router.put('/:id/escalate', escalateTicket);
router.put('/:id/close', closeTicket);
router.put('/:id', updateTicket);

export default router;
