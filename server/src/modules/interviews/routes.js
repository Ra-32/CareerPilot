import { Router } from 'express';
import { requireAuth } from '../../middleware/auth.js';
import { validate } from '../../middleware/validate.js';
import { interviewListSchema, interviewPatchSchema, interviewSchema } from './validation.js';
import * as controller from './controller.js';

export const interviewRouter = Router();
interviewRouter.use(requireAuth);
interviewRouter.get('/', validate(interviewListSchema, 'query'), controller.list);
interviewRouter.post('/', validate(interviewSchema), controller.create);
interviewRouter.get('/:id', controller.get);
interviewRouter.patch('/:id', validate(interviewPatchSchema), controller.update);
interviewRouter.delete('/:id', controller.remove);
