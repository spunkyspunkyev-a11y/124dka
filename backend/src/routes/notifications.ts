import { Router, Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { requireAuth } from '../middleware/auth';

const router = Router();
const prisma = new PrismaClient();

// Register push token
router.post('/register', requireAuth, async (req: Request, res: Response) => {
  const { token, platform } = req.body;
  try {
    await prisma.user.update({
      where: { id: req.userId! },
      data: { pushToken: token, platform },
    });
    return res.json({ success: true });
  } catch {
    return res.status(500).json({ error: 'Failed to register token' });
  }
});

export default router;
