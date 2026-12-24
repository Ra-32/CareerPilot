import mongoose from 'mongoose';
import { env } from '../config/env.js';

export async function connectDatabase() {
  await mongoose.connect(env.MONGODB_URI, { serverSelectionTimeoutMS: 10000 });
  console.info('MongoDB Atlas connected');
}
