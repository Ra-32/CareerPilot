import { Router } from 'express';
import { requireAuth } from '../../middleware/auth.js';
import { overview } from './service.js';

export const analyticsRouter = Router();
analyticsRouter.use(requireAuth);
analyticsRouter.get('/overview', async (req, res) => res.json({ success: true, data: await overview(req.userId) }));
