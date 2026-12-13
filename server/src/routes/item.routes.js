import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { createItemSchema, updateItemSchema } from '../validators/item.validator.js';
import { list, listMine, getOne, create, update, remove } from '../controllers/item.controller.js';

const router = Router();

// Every item route needs a logged-in user.
router.use(requireAuth);

router.get('/', list);
router.get('/mine', listMine); // must stay above '/:id'
router.get('/:id', getOne);
router.post('/', validate(createItemSchema), create);
router.put('/:id', validate(updateItemSchema), update);
router.delete('/:id', remove);

export default router;
