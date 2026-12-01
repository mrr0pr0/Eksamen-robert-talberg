import { Router } from 'express';
import {
  getAdminSession,
  loginAdmin,
} from '../middleware/adminAuth.js';

const router = Router();

router.get('/me', getAdminSession);
router.post('/login', loginAdmin);

export default router;
