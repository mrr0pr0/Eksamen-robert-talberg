import { Router } from 'express';
import { getClientIp, getRole } from '../middleware/ipRole.js';

const router = Router();

// Frontend bruker denne ruten for å se hvilken rolle klientens IP har.
// requireKnownRole i server.js har allerede avslått IP-er uten rolle med 403.
router.get('/', (req, res) => {
  res.json({ role: getRole(getClientIp(req)) }); // returnerer rollen til klienten
});

export default router; 
