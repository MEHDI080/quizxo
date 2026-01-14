import { Router } from 'express';
import { body } from 'express-validator';
import { submitQuizResult, getUserHistory, getLeaderboard } from '../controllers/quiz.controller';
import { authMiddleware } from '../middlewares/auth.middleware';
import { validate } from '../middlewares/validation.middleware';

const router = Router();

router.post(
  '/submit',
  authMiddleware,
  validate([
    body('categoryId').notEmpty().withMessage('ID de catégorie requis'),
    body('score').isInt({ min: 0 }).withMessage('Score invalide'),
    body('total').isInt({ min: 1 }).withMessage('Total invalide'),
  ]),
  submitQuizResult
);

router.get('/history', authMiddleware, getUserHistory);

router.get('/leaderboard', getLeaderboard);

export default router;
