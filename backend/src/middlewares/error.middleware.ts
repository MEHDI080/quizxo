import { Request, Response, NextFunction, RequestHandler } from 'express';
import { errorResponse, serverErrorResponse } from '../utils/response';

export class AppError extends Error {
  statusCode: number;
  isOperational: boolean;

  constructor(message: string, statusCode: number = 400) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = true;
    Error.captureStackTrace(this, this.constructor);
  }
}

export function errorHandler(err: Error | AppError, _req: Request, res: Response, _next: NextFunction) {
  if (err instanceof AppError) {
    return errorResponse(res, err.message, err.statusCode);
  }

  console.error('❌ Unhandled Error:', err);

  if (process.env.NODE_ENV === 'development') {
    return res.status(500).json({
      success: false,
      error: err.message,
      stack: err.stack,
    });
  }

  return serverErrorResponse(res, 'Une erreur est survenue');
}

export function notFoundHandler(req: Request, res: Response) {
  return errorResponse(res, `Route ${req.originalUrl} non trouvée`, 404);
}

export function asyncHandler(fn: RequestHandler): RequestHandler {
  return (req: Request, res: Response, next: NextFunction) => {
    // Ensure returned promise rejections are forwarded to the error handler
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}
