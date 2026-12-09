import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { createRequestSchema } from '../validators/request.validator.js';

import {
  createRequest,
  getMyRequestsController,
  getIncomingRequestsController,
  approveRequestController,
  declineRequestController,
  cancelRequestController,
  collectRequestController,
  returnRequestController,
} from '../controllers/request.controller.js';

const router = Router();

// Create a borrowing request.
router.post('/', requireAuth, validate(createRequestSchema), createRequest);

// Get requests made by the logged-in user.
router.get('/mine', requireAuth, getMyRequestsController);

// Get requests received by the logged-in user.
router.get('/incoming', requireAuth, getIncomingRequestsController);

// Request status actions.
router.patch('/:id/approve', requireAuth, approveRequestController);
router.patch('/:id/decline', requireAuth, declineRequestController);
router.patch('/:id/cancel', requireAuth, cancelRequestController);
router.patch('/:id/collect', requireAuth, collectRequestController);
router.patch('/:id/return', requireAuth, returnRequestController);

export default router;
