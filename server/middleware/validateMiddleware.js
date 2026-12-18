import { validationResult } from 'express-validator';

/**
 * Checks express-validator results and returns a clean 400 response if invalid.
 */
export const validateRequest = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    res.status(400);
    return next(
      new Error(
        errors
          .array()
          .map((e) => e.msg)
          .join(', ')
      )
    );
  }
  next();
};
