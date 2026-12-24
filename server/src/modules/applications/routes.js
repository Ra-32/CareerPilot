import { Router } from 'express';
import { requireAuth } from '../../middleware/auth.js';
import { validate } from '../../middleware/validate.js';
import { applicationPatchSchema, applicationSchema, listSchema } from './validation.js';
import * as controller from './controller.js';

export const applicationRouter = Router();
applicationRouter.use(requireAuth);
applicationRouter.get('/', validate(listSchema, 'query'), controller.list);
applicationRouter.post('/', validate(applicationSchema), controller.create);
applicationRouter.get('/:id', controller.get);
applicationRouter.patch('/:id', validate(applicationPatchSchema), controller.update);
applicationRouter.delete('/:id', controller.remove);
