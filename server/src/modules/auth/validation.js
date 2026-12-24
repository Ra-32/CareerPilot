import { z } from 'zod';

export const registerSchema = z.object({
  name: z.string().trim().min(2).max(80),
  email: z.string().trim().email().max(254),
  password: z.string().min(12).max(128).regex(/[a-z]/).regex(/[A-Z]/).regex(/[0-9]/)
}).strict();
export const loginSchema = z.object({ email: z.string().trim().email(), password: z.string().min(1) }).strict();
export const profileSchema = z.object({ name: z.string().trim().min(2).max(80) }).strict();
