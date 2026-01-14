import { Router } from 'express';
import { body } from 'express-validator';
import { register, login, getMe, logout } from '../controllers/auth.controller';
import { authMiddleware } from '../middlewares/auth.middleware';
import { validate } from '../middlewares/validation.middleware';

const router = Router();

router.post(
  '/register',
  validate([
    body('userName').trim().isLength({ min: 2, max: 50 }).withMessage('Le nom d\'utilisateur doit contenir entre 2 et 50 caractères'),
    body('password').isLength({ min: 4 }).withMessage('Le mot de passe doit contenir au moins 4 caractères'),
  ]),
  register
);

router.post(
  '/login',
  validate([
    body('userName').notEmpty().withMessage('Nom d\'utilisateur requis'),
    body('password').notEmpty().withMessage('Mot de passe requis'),
  ]),
  login
);

router.get('/me', authMiddleware, getMe);

router.post('/logout', authMiddleware, logout);

export default router;
