import { Router } from 'express';
import { prisma } from '../config/prisma.js';

const router = Router();

// GET /api/health – confirms the server is running and the database is reachable.
router.get('/', async (_req, res) => {
  let database = 'connected';
  try {
    await prisma.$queryRaw`SELECT 1`;
  } catch {
    database = 'disconnected';
  }
  res.status(database === 'connected' ? 200 : 503).json({ status: 'ok', database });
});

export default router;
