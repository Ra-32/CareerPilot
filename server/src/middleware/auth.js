import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { ApiError } from './errors.js';

export function requireAuth(req, _res, next) {
  const match = /^Bearer (.+)$/.exec(req.get('authorization') || '');
  if (!match) return next(new ApiError(401, 'Authentication required'));
  try {
    const payload = jwt.verify(match[1], env.JWT_ACCESS_SECRET, { algorithms: ['HS256'] });
    if (payload.type !== 'access') throw new Error('Wrong token type');
    req.userId = payload.sub;
    next();
  } catch { next(new ApiError(401, 'Invalid or expired access token')); }
}

export function requireSameOrigin(req, _res, next) {
  const origin = req.get('origin');
  if (origin !== env.CLIENT_URL) return next(new ApiError(403, 'Invalid request origin'));
  next();
}
