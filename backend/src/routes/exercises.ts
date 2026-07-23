import { Router } from 'express';
import { getAllExercises, getExerciseDetail } from '../controllers/exerciseController';

const router = Router();

router.get('/', getAllExercises);
router.get('/:idOrName', getExerciseDetail);

export default router;
