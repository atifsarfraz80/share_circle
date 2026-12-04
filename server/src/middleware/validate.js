import { HttpError } from './error.js';

// Validates req.body against a Zod schema and replaces it with the cleaned data.
export const validate = (schema) => (req, res, next) => {
  const result = schema.safeParse(req.body);

  if (!result.success) {
    const errors = result.error.issues.map((issue) => ({
      field: issue.path.join('.'),
      message: issue.message,
    }));
    return next(new HttpError(400, 'Validation failed', errors));
  }

  req.body = result.data;
  next();
};
