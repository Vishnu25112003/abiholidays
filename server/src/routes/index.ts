import { Router } from 'express';
import adminRoutes from './admin.routes.js';
import healthRoutes from './health.routes.js';
import publicRoutes from './public.routes.js';

const router = Router();

router.use('/health', healthRoutes);
router.use('/admin', adminRoutes);
router.use('/', publicRoutes);

export default router;
