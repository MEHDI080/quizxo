import { Request, Response, NextFunction } from 'express';
import { validationResult, ValidationChain } from 'express-validator';
import { errorResponse } from '../utils/response';

export function validate(validations: ValidationChain[]) {
  return async (req: Request, res: Response, next: NextFunction) => {
    await Promise.all(validations.map((validation) => validation.run(req)));

    const errors = validationResult(req);
    if (errors.isEmpty()) {
      return next();
    }

    const extractedErrors = errors.array().map((err) => ({
      field: (err as any).param || (err as any).path || 'unknown',
      message: err.msg,
    }));

    // Return structured errors array and use 422 Unprocessable Entity
    return errorResponse(res, { errors: extractedErrors }, 422);
  };
}
