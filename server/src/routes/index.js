import { Router } from 'express';
import authRoutes from './auth.routes.js';
import userRoutes from './user.routes.js';

const router = Router();

router.use('/auth', authRoutes);
router.use('/users', userRoutes);
// Abdullah adds: router.use('/items', itemRoutes);
// Abdur adds:    router.use('/requests', requestRoutes);

export default router;
