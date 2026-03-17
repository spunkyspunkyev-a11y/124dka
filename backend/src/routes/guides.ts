import { Router, Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { requireAuth } from '../middleware/auth';

const router = Router();
const prisma = new PrismaClient();

// Get guides
router.get('/', requireAuth, async (req: Request, res: Response) => {
  const { category } = req.query;
  const tier = req.userTier?.toLowerCase();

  try {
    const where: any = { published: true };
    if (category) where.category = category;

    const guides = await prisma.guide.findMany({
      where,
      orderBy: [{ sortOrder: 'asc' }, { createdAt: 'desc' }],
      select: {
        id: true, title: true, category: true, tier: true,
        imageUrl: true, readTime: true, tags: true, createdAt: true,
      },
    });

    // Add access flag
    const enriched = guides.map((g) => ({
      ...g,
      accessible: canAccess(tier || 'basic', g.tier),
    }));

    return res.json(enriched);
  } catch {
    return res.status(500).json({ error: 'Failed to get guides' });
  }
});

// Get single guide (with content gating)
router.get('/:id', requireAuth, async (req: Request, res: Response) => {
  const tier = req.userTier?.toLowerCase();

  try {
    const guide = await prisma.guide.findUnique({ where: { id: req.params.id } });
    if (!guide) return res.status(404).json({ error: 'Guide not found' });

    if (!canAccess(tier || 'basic', guide.tier)) {
      return res.status(403).json({
        error: 'Upgrade required',
        requiredTier: guide.tier,
      });
    }

    return res.json(guide);
  } catch {
    return res.status(500).json({ error: 'Failed to get guide' });
  }
});

function canAccess(userTier: string, guideTier: string): boolean {
  if (guideTier === 'basic') return true;
  if (guideTier === 'invite_boost') return ['invite_boost', 'pro'].includes(userTier);
  if (guideTier === 'pro') return userTier === 'pro';
  return false;
}

export default router;
