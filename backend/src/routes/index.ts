import { Router } from 'express';
import authRoutes from './auth.routes';
import categoryRoutes from './category.routes';
import questionRoutes from './question.routes';
import quizRoutes from './quiz.routes';

const router = Router();

router.use('/auth', authRoutes);
router.use('/categories', categoryRoutes);
router.use('/questions', questionRoutes);
router.use('/quiz', quizRoutes);

router.get('/health', (_req, res) => {
  res.json({
    success: true,
    message: 'QuizXO API is running',
    timestamp: new Date().toISOString(),
  });
});

export default router;
