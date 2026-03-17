import { Router, Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { requireAuth } from '../middleware/auth';

const router = Router();
const prisma = new PrismaClient();

// Get user's invite code
router.get('/code', requireAuth, async (req: Request, res: Response) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.userId! },
      select: { inviteCode: true, inviteCount: true },
    });
    return res.json({ code: user?.inviteCode, count: user?.inviteCount });
  } catch {
    return res.status(500).json({ error: 'Failed to get invite code' });
  }
});

// Verify invite code (used during registration)
router.post('/verify', requireAuth, async (req: Request, res: Response) => {
  const { code } = req.body;
  try {
    const user = await prisma.user.findUnique({ where: { inviteCode: code?.toUpperCase() } });
    return res.json({ success: !!user, senderId: user?.id });
  } catch {
    return res.status(500).json({ error: 'Failed to verify code' });
  }
});

export default router;
