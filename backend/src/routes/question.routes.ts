import { Router } from 'express';
import { getQuestionsByCategory, getAllQuestions } from '../controllers/question.controller';

const router = Router();

router.get('/', getAllQuestions);
router.get('/category/:categoryId', getQuestionsByCategory);

export default router;
