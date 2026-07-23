import { Router } from 'express';
import { chatWithCoach } from '../controllers/aiController';
import { authMiddleware } from '../middleware/authMiddleware';

const router = Router();

router.post('/chat', authMiddleware, chatWithCoach);

export default router;
