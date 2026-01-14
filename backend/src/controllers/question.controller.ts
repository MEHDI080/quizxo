import { Request, Response } from 'express';
import prisma from '../config/database';
import { successResponse } from '../utils/response';
import { asyncHandler, AppError } from '../middlewares/error.middleware';
import { getCache, setCache } from '../config/redis';

export const getQuestionsByCategory = asyncHandler(async (req: Request, res: Response) => {
  const { categoryId } = req.params;

  const cacheKey = `questions:category:${categoryId}`;
  
  const cached = await getCache(cacheKey);
  if (cached) {
    return successResponse(res, cached);
  }

  const category = await prisma.category.findUnique({
    where: { categoryId },
  });

  if (!category) {
    throw new AppError('Catégorie non trouvée', 404);
  }

  const questions = await prisma.question.findMany({
    where: { categoryId: category.id },
    select: {
      id: true,
      questionId: true,
      text: true,
      choices: true,
      correctIndex: true,
    },
    take: 5,
  });

  await setCache(cacheKey, questions, 3600);

  return successResponse(res, questions);
});

export const getAllQuestions = asyncHandler(async (_req: Request, res: Response) => {
  const questions = await prisma.question.findMany({
    select: {
      id: true,
      questionId: true,
      text: true,
      choices: true,
      correctIndex: true,
      category: {
        select: {
          categoryId: true,
          title: true,
        },
      },
    },
  });

  return successResponse(res, questions);
});
