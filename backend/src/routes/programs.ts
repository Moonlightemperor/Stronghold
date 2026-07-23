import { Router } from 'express';
import { 
  generateProgram, 
  getUserPrograms, 
  getProgramDetail, 
  chatForProgram, 
  saveCustomProgram 
} from '../controllers/programController';
import { authMiddleware } from '../middleware/authMiddleware';

const router = Router();

// Secure all program routes
router.use(authMiddleware);

router.post('/generate', generateProgram);
router.post('/chat', chatForProgram);
router.post('/save', saveCustomProgram);
router.get('/', getUserPrograms);
router.get('/:id', getProgramDetail);

export default router;
