import { Request, Response } from 'express';
import prisma from '../config/database';
import { hashPassword, comparePassword, validatePassword, validateUserName } from '../utils/password';
import { generateToken } from '../utils/jwt';
import { successResponse, createdResponse, unauthorizedResponse } from '../utils/response';
import { AppError, asyncHandler } from '../middlewares/error.middleware';
import { AuthRequest } from '../middlewares/auth.middleware';

export const register = asyncHandler(async (req: Request, res: Response) => {
  const { userName, password } = req.body;

  const userNameValidation = validateUserName(userName);
  if (!userNameValidation.valid) {
    throw new AppError(userNameValidation.message!, 400);
  }

  const passwordValidation = validatePassword(password);
  if (!passwordValidation.valid) {
    throw new AppError(passwordValidation.message!, 400);
  }

  const existingUser = await prisma.user.findUnique({
    where: { userName: userName.trim() },
  });

  if (existingUser) {
    throw new AppError('Ce nom d\'utilisateur existe déjà', 409);
  }

  const passwordHash = await hashPassword(password);

  const user = await prisma.user.create({
    data: {
      userName: userName.trim(),
      passwordHash,
    },
    select: {
      id: true,
      userName: true,
      createdAt: true,
    },
  });

  const token = generateToken({
    userId: user.id,
    userName: user.userName,
  });

  return createdResponse(res, {
    user,
    token,
  }, 'Compte créé avec succès');
});

export const login = asyncHandler(async (req: Request, res: Response) => {
  const { userName, password } = req.body;

  if (!userName || !password) {
    throw new AppError('Nom d\'utilisateur et mot de passe requis', 400);
  }

  const user = await prisma.user.findUnique({
    where: { userName: userName.trim() },
  });

  if (!user) {
    throw new AppError('Nom d\'utilisateur ou mot de passe incorrect', 401);
  }

  const isPasswordValid = await comparePassword(password, user.passwordHash);

  if (!isPasswordValid) {
    throw new AppError('Nom d\'utilisateur ou mot de passe incorrect', 401);
  }

  const token = generateToken({
    userId: user.id,
    userName: user.userName,
  });

  return successResponse(res, {
    user: {
      id: user.id,
      userName: user.userName,
      createdAt: user.createdAt,
    },
    token,
  }, 'Connexion réussie');
});

export const getMe = asyncHandler(async (req: AuthRequest, res: Response) => {
  if (!req.user) {
    return unauthorizedResponse(res);
  }

  const user = await prisma.user.findUnique({
    where: { id: req.user.userId },
    select: {
      id: true,
      userName: true,
      createdAt: true,
      updatedAt: true,
    },
  });

  if (!user) {
    throw new AppError('Utilisateur non trouvé', 404);
  }

  return successResponse(res, { user });
});

export const logout = asyncHandler(async (_req: AuthRequest, res: Response) => {
  return successResponse(res, null, 'Déconnexion réussie');
});
