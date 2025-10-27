import { Request, Response, NextFunction } from 'express';
import { FieldValidationError, validationResult } from 'express-validator';
import { RequestValidationError } from '../errors/request-validation-error';

const validateRequest = (req: Request, res: Response, next: NextFunction) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return next(
      new RequestValidationError(errors.array() as FieldValidationError[]),
    );
  }
  next();
};

export { validateRequest };
