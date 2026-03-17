import { Router, Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { requireAuth, requirePro } from '../middleware/auth';
import { chatWithCoach, generateDailyTip } from '../services/openai';

const router = Router();
const prisma = new PrismaClient();

// Chat with AI Coach (Pro only)
router.post('/chat', requireAuth, requirePro, async (req: Request, res: Response) => {
  const { message, history } = req.body;

  if (!message?.trim()) {
    return res.status(400).json({ error: 'Message is required' });
  }

  try {
    const user = await prisma.user.findUnique({ where: { id: req.userId! } });
    const analysis = await prisma.analysis.findUnique({ where: { userId: req.userId! } });

    const response = await chatWithCoach(message, history || [], {
      name: user?.name || undefined,
      pslLevel: analysis?.pslLevel,
      mindsetScore: analysis?.mindsetScore,
      lifestyleScore: analysis?.lifestyleScore,
    });

    // Save message to DB
    await prisma.chatMessage.createMany({
      data: [
        { userId: req.userId!, role: 'user', content: message },
        { userId: req.userId!, role: 'assistant', content: response },
      ],
    });

    return res.json({
      message: {
        id: Date.now().toString(),
        role: 'assistant',
        content: response,
        timestamp: new Date().toISOString(),
      },
    });
  } catch (err) {
    console.error('Coach chat error:', err);
    return res.status(500).json({ error: 'Coach is unavailable. Please try again.' });
  }
});

// Get daily tip
router.get('/daily-tip', requireAuth, async (req: Request, res: Response) => {
  try {
    const analysis = await prisma.analysis.findUnique({ where: { userId: req.userId! } });
    const tip = await generateDailyTip(analysis?.pslLevel);
    return res.json({ tip });
  } catch {
    return res.json({ tip: 'Drink water, not excuses.' });
  }
});

// Get chat history
router.get('/history', requireAuth, requirePro, async (req: Request, res: Response) => {
  try {
    const messages = await prisma.chatMessage.findMany({
      where: { userId: req.userId! },
      orderBy: { createdAt: 'asc' },
      take: 100,
    });
    return res.json(messages.map((m) => ({
      id: m.id,
      role: m.role,
      content: m.content,
      timestamp: m.createdAt,
    })));
  } catch {
    return res.status(500).json({ error: 'Failed to get chat history' });
  }
});

export default router;
