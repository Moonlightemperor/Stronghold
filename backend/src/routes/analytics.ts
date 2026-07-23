import { Router } from 'express';
import { getAnalytics, logWorkoutSession, getWorkouts } from '../controllers/analyticsController';
import { authMiddleware } from '../middleware/authMiddleware';

const router = Router();

// Secure all analytics routes
router.use(authMiddleware);

router.get('/', getAnalytics);
router.get('/workouts', getWorkouts);
router.post('/log', logWorkoutSession);

export default router;
