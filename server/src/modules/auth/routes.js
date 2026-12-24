import { Router } from 'express';
import { rateLimit } from 'express-rate-limit';
import * as controller from './controller.js';
import { validate } from '../../middleware/validate.js';
import { requireAuth, requireSameOrigin } from '../../middleware/auth.js';
import { loginSchema, profileSchema, registerSchema } from './validation.js';

export const authRouter = Router();
const authLimit = rateLimit({ windowMs: 15 * 60 * 1000, limit: 10, standardHeaders: 'draft-8', legacyHeaders: false });
authRouter.post('/register', authLimit, validate(registerSchema), controller.register);
authRouter.post('/login', authLimit, validate(loginSchema), controller.login);
authRouter.post('/refresh', requireSameOrigin, controller.refresh);
authRouter.post('/logout', requireSameOrigin, controller.logout);
authRouter.get('/me', requireAuth, controller.me);
authRouter.patch('/me', requireAuth, validate(profileSchema), controller.profile);
