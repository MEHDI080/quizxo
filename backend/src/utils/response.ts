import { Response } from 'express';

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  message?: string;
  // error can be a string or a structured object (e.g., { errors: [...] })
  error?: any;
}

export function successResponse<T>(res: Response, data: T, message?: string, statusCode: number = 200) {
  const response: ApiResponse<T> = {
    success: true,
    data,
    message,
  };
  return res.status(statusCode).json(response);
}

export function errorResponse(res: Response, error: any, statusCode: number = 400) {
  const response: ApiResponse = {
    success: false,
    error,
  };
  return res.status(statusCode).json(response);
}

export function createdResponse<T>(res: Response, data: T, message?: string) {
  return successResponse(res, data, message, 201);
}

export function unauthorizedResponse(res: Response, message: string = 'Non autorisé') {
  return errorResponse(res, message, 401);
}

export function notFoundResponse(res: Response, message: string = 'Ressource non trouvée') {
  return errorResponse(res, message, 404);
}

export function serverErrorResponse(res: Response, message: string = 'Erreur serveur') {
  return errorResponse(res, message, 500);
}
