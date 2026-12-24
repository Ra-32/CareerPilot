import mongoose from 'mongoose';
import { ApiError } from '../middleware/errors.js';

export function assertId(value) {
  if (!mongoose.isValidObjectId(value)) throw new ApiError(400, 'Invalid identifier');
  return value;
}
