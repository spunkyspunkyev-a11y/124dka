import { Router, Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { requireAuth } from '../middleware/auth';

const router = Router();
const prisma = new PrismaClient();

// Update profile
router.patch('/profile', requireAuth, async (req: Request, res: Response) => {
  const { name } = req.body;
  try {
    const user = await prisma.user.update({
      where: { id: req.userId! },
      data: { name },
      select: {
        id: true, email: true, name: true, tier: true,
        inviteCode: true, inviteCount: true, points: true,
        streak: true, photoUrl: true, createdAt: true,
      },
    });
    return res.json({ ...user, tier: user.tier.toLowerCase() });
  } catch {
    return res.status(500).json({ error: 'Failed to update profile' });
  }
});

// Upload photo
router.post('/photo', requireAuth, async (req: Request, res: Response) => {
  const { photo } = req.body; // base64
  try {
    // In production: upload to S3/Cloudflare R2, return URL
    // For now, store a placeholder reference
    const photoUrl = `https://storage.iqmaxx.app/photos/${req.userId}.jpg`;
    await prisma.user.update({
      where: { id: req.userId! },
      data: { photoUrl },
    });
    return res.json({ url: photoUrl });
  } catch {
    return res.status(500).json({ error: 'Failed to upload photo' });
  }
});

export default router;
