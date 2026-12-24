import mongoose from 'mongoose';
import { ZodError } from 'zod';

export class ApiError extends Error {
  constructor(status, message, details) { super(message); this.status = status; this.details = details; }
}

export function notFound(_req, _res, next) { next(new ApiError(404, 'Route not found')); }

export function errorHandler(error, _req, res, _next) {
  if (error instanceof ZodError) return res.status(400).json({ success: false, error: { message: 'Validation failed', details: error.issues.map(issue => ({ path: issue.path.join('.'), message: issue.message })) } });
  if (error instanceof mongoose.Error.CastError) return res.status(400).json({ success: false, error: { message: 'Invalid identifier' } });
  if (error?.code === 11000) return res.status(409).json({ success: false, error: { message: 'A record with this value already exists' } });
  if (error instanceof mongoose.Error.ValidationError) return res.status(400).json({ success: false, error: { message: 'Validation failed' } });
  const status = error.status || 500;
  if (status >= 500) console.error(error);
  return res.status(status).json({ success: false, error: { message: status >= 500 ? 'Internal server error' : error.message, ...(status < 500 && error.details ? { details: error.details } : {}) } });
}
