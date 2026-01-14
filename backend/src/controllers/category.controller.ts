import { Request, Response } from 'express';
import prisma from '../config/database';
import { successResponse } from '../utils/response';
import { asyncHandler, AppError } from '../middlewares/error.middleware';
import { getCache, setCache } from '../config/redis';

export const getAllCategories = asyncHandler(async (_req: Request, res: Response) => {
  const cacheKey = 'categories:all';
  
  const cached = await getCache(cacheKey);
  if (cached) {
    return successResponse(res, cached);
  }

  const categories = await prisma.category.findMany({
    select: {
      id: true,
      categoryId: true,
      title: true,
      icon: true,
    },
    orderBy: {
      title: 'asc',
    },
  });

  await setCache(cacheKey, categories, 3600);

  return successResponse(res, categories);
});

export const getCategoryById = asyncHandler(async (req: Request, res: Response) => {
  const { id } = req.params;

  const category = await prisma.category.findUnique({
    where: { categoryId: id },
    select: {
      id: true,
      categoryId: true,
      title: true,
      icon: true,
    },
  });

  if (!category) {
    throw new AppError('Catégorie non trouvée', 404);
  }

  return successResponse(res, category);
});
