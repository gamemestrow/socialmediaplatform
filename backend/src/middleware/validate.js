import { ZodError } from 'zod';
import ApiError from '../utils/ApiError.js';

/**
 * Validate `req[source]` (body, query, or params) against a Zod schema.
 * Writes the coerced/sanitized result back to `req[source]` so controllers
 * only ever handle clean, typed input.
 *
 * @param {import('zod').ZodSchema} schema
 * @param {'body'|'query'|'params'} [source='body']
 */
const validate =
  (schema, source = 'body') =>
  (req, _res, next) => {
    try {
      req[source] = schema.parse(req[source]);
      return next();
    } catch (err) {
      if (err instanceof ZodError) {
        const errors = err.issues.map((issue) => ({
          field: issue.path.join('.'),
          message: issue.message,
        }));
        return next(new ApiError(400, errors[0]?.message || 'Validation failed.', errors));
      }
      return next(err);
    }
  };

export default validate;
