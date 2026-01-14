import { Response } from 'express';
import prisma from '../config/database';
import { successResponse, createdResponse } from '../utils/response';
import { asyncHandler, AppError } from '../middlewares/error.middleware';
import { AuthRequest } from '../middlewares/auth.middleware';

export const submitQuizResult = asyncHandler(async (req: AuthRequest, res: Response) => {
  if (!req.user) {
    throw new AppError('Non autorisé', 401);
  }

  const { categoryId, score, total } = req.body;

  if (typeof score !== 'number' || typeof total !== 'number') {
    throw new AppError('Score et total requis', 400);
  }

  if (score < 0 || score > total) {
    throw new AppError('Score invalide', 400);
  }

  const category = await prisma.category.findUnique({
    where: { categoryId },
  });

  if (!category) {
    throw new AppError('Catégorie non trouvée', 404);
  }

  const result = await prisma.quizResult.create({
    data: {
      userId: req.user.userId,
      categoryId: category.id,
      score,
      total,
    },
    include: {
      category: {
        select: {
          categoryId: true,
          title: true,
        },
      },
      user: {
        select: {
          userName: true,
        },
      },
    },
  });

  return createdResponse(res, {
    id: result.id,
    userName: result.user.userName,
    categoryId: result.category.categoryId,
    categoryTitle: result.category.title,
    score: result.score,
    total: result.total,
    finishedAt: result.finishedAt,
  }, 'Résultat enregistré avec succès');
});

export const getUserHistory = asyncHandler(async (req: AuthRequest, res: Response) => {
  if (!req.user) {
    throw new AppError('Non autorisé', 401);
  }

  const { limit = 100, offset = 0 } = req.query;

  const results = await prisma.quizResult.findMany({
    where: { userId: req.user.userId },
    include: {
      category: {
        select: {
          categoryId: true,
          title: true,
        },
      },
    },
    orderBy: {
      finishedAt: 'desc',
    },
    take: Number(limit),
    skip: Number(offset),
  });

  const formattedResults = results.map((result) => ({
    id: result.id,
    userName: req.user!.userName,
    categoryId: result.category.categoryId,
    categoryTitle: result.category.title,
    score: result.score,
    total: result.total,
    finishedAt: result.finishedAt,
  }));

  return successResponse(res, formattedResults);
});

export const getLeaderboard = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { categoryId, limit = 10 } = req.query;

  const where: any = {};
  
  if (categoryId) {
    const category = await prisma.category.findUnique({
      where: { categoryId: categoryId as string },
    });
    
    if (category) {
      where.categoryId = category.id;
    }
  }

  const topResults = await prisma.quizResult.findMany({
    where,
    include: {
      user: {
        select: {
          userName: true,
        },
      },
      category: {
        select: {
          categoryId: true,
          title: true,
        },
      },
    },
    orderBy: [
      { score: 'desc' },
      { finishedAt: 'asc' },
    ],
    take: Number(limit),
  });

  const leaderboard = topResults.map((result, index) => ({
    rank: index + 1,
    userName: result.user.userName,
    categoryId: result.category.categoryId,
    categoryTitle: result.category.title,
    score: result.score,
    total: result.total,
    finishedAt: result.finishedAt,
  }));

  return successResponse(res, leaderboard);
});
