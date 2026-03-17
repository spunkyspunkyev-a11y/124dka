import { Router, Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { requireAdmin } from '../middleware/auth';

const router = Router();
const prisma = new PrismaClient();

router.use(requireAdmin);

// Stats
router.get('/stats', async (req: Request, res: Response) => {
  try {
    const [totalUsers, proUsers, totalSubs, totalRevenue] = await Promise.all([
      prisma.user.count(),
      prisma.user.count({ where: { tier: 'PRO' } }),
      prisma.subscription.count({ where: { status: 'active' } }),
      prisma.subscription.count(),
    ]);

    const recentUsers = await prisma.user.findMany({
      orderBy: { createdAt: 'desc' },
      take: 10,
      select: {
        id: true, email: true, name: true, tier: true,
        country: true, createdAt: true, points: true,
      },
    });

    return res.json({
      totalUsers,
      proUsers,
      totalSubs,
      recentUsers,
    });
  } catch {
    return res.status(500).json({ error: 'Failed to get stats' });
  }
});

// Users management
router.get('/users', async (req: Request, res: Response) => {
  const { page = 1, limit = 50, tier, search } = req.query;
  try {
    const where: any = {};
    if (tier) where.tier = (tier as string).toUpperCase();
    if (search) {
      where.OR = [
        { email: { contains: search as string, mode: 'insensitive' } },
        { name: { contains: search as string, mode: 'insensitive' } },
      ];
    }

    const [users, total] = await Promise.all([
      prisma.user.findMany({
        where,
        skip: (Number(page) - 1) * Number(limit),
        take: Number(limit),
        orderBy: { createdAt: 'desc' },
        select: {
          id: true, email: true, name: true, tier: true,
          country: true, ipAddress: true, inviteCount: true,
          points: true, streak: true, createdAt: true,
        },
      }),
      prisma.user.count({ where }),
    ]);

    return res.json({ users, total, page: Number(page), limit: Number(limit) });
  } catch {
    return res.status(500).json({ error: 'Failed to get users' });
  }
});

// Update user tier
router.patch('/users/:id/tier', async (req: Request, res: Response) => {
  const { tier } = req.body;
  try {
    const user = await prisma.user.update({
      where: { id: req.params.id },
      data: { tier: tier.toUpperCase() as any },
    });
    return res.json({ success: true, tier: user.tier });
  } catch {
    return res.status(500).json({ error: 'Failed to update tier' });
  }
});

// Guides management
router.get('/guides', async (req: Request, res: Response) => {
  try {
    const guides = await prisma.guide.findMany({ orderBy: { sortOrder: 'asc' } });
    return res.json(guides);
  } catch {
    return res.status(500).json({ error: 'Failed to get guides' });
  }
});

router.post('/guides', async (req: Request, res: Response) => {
  const { title, content, category, tier, imageUrl, readTime, tags } = req.body;
  try {
    const guide = await prisma.guide.create({
      data: { title, content, category, tier: tier || 'basic', imageUrl, readTime: readTime || 5, tags: tags || [] },
    });
    return res.status(201).json(guide);
  } catch {
    return res.status(500).json({ error: 'Failed to create guide' });
  }
});

router.patch('/guides/:id', async (req: Request, res: Response) => {
  try {
    const guide = await prisma.guide.update({ where: { id: req.params.id }, data: req.body });
    return res.json(guide);
  } catch {
    return res.status(500).json({ error: 'Failed to update guide' });
  }
});

router.delete('/guides/:id', async (req: Request, res: Response) => {
  try {
    await prisma.guide.delete({ where: { id: req.params.id } });
    return res.json({ success: true });
  } catch {
    return res.status(500).json({ error: 'Failed to delete guide' });
  }
});

// Daily Tasks management
router.get('/tasks', async (req: Request, res: Response) => {
  try {
    const tasks = await prisma.dailyTask.findMany({ orderBy: { sortOrder: 'asc' } });
    return res.json(tasks);
  } catch {
    return res.status(500).json({ error: 'Failed to get tasks' });
  }
});

router.post('/tasks', async (req: Request, res: Response) => {
  const { title, description, points, icon, category } = req.body;
  try {
    const task = await prisma.dailyTask.create({ data: { title, description, points, icon, category } });
    return res.status(201).json(task);
  } catch {
    return res.status(500).json({ error: 'Failed to create task' });
  }
});

router.patch('/tasks/:id', async (req: Request, res: Response) => {
  try {
    const task = await prisma.dailyTask.update({ where: { id: req.params.id }, data: req.body });
    return res.json(task);
  } catch {
    return res.status(500).json({ error: 'Failed to update task' });
  }
});

// Promo codes management
router.get('/promos', async (req: Request, res: Response) => {
  try {
    const promos = await prisma.promoCode.findMany({ orderBy: { createdAt: 'desc' } });
    return res.json(promos);
  } catch {
    return res.status(500).json({ error: 'Failed to get promos' });
  }
});

router.post('/promos', async (req: Request, res: Response) => {
  const { code, type, value, maxUses, expiresAt } = req.body;
  try {
    const promo = await prisma.promoCode.create({
      data: {
        code: code.toUpperCase(),
        type,
        value,
        maxUses: maxUses || 100,
        expiresAt: expiresAt ? new Date(expiresAt) : undefined,
      },
    });
    return res.status(201).json(promo);
  } catch {
    return res.status(500).json({ error: 'Failed to create promo code' });
  }
});

router.patch('/promos/:id', async (req: Request, res: Response) => {
  try {
    const promo = await prisma.promoCode.update({ where: { id: req.params.id }, data: req.body });
    return res.json(promo);
  } catch {
    return res.status(500).json({ error: 'Failed to update promo' });
  }
});

// Subscriptions list (with IP tracking)
router.get('/subscriptions', async (req: Request, res: Response) => {
  try {
    const subs = await prisma.subscription.findMany({
      orderBy: { createdAt: 'desc' },
      take: 100,
      include: {
        user: { select: { email: true, name: true } },
      },
    });
    return res.json(subs);
  } catch {
    return res.status(500).json({ error: 'Failed to get subscriptions' });
  }
});

// Notifications
router.post('/notifications/send', async (req: Request, res: Response) => {
  const { title, body, type } = req.body;
  try {
    const notification = await prisma.notification.create({
      data: { title, body, type, scheduledAt: new Date() },
    });
    // In production: send via Expo push notification service
    return res.json({ success: true, id: notification.id });
  } catch {
    return res.status(500).json({ error: 'Failed to send notification' });
  }
});

export default router;
