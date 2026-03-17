import { Router, Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { requireAuth } from '../middleware/auth';

const router = Router();
const prisma = new PrismaClient();

// Get daily tasks
router.get('/daily', requireAuth, async (req: Request, res: Response) => {
  const today = new Date().toISOString().split('T')[0];

  try {
    const tasks = await prisma.dailyTask.findMany({
      where: { active: true },
      orderBy: { sortOrder: 'asc' },
    });

    const completions = await prisma.taskCompletion.findMany({
      where: { userId: req.userId!, date: today },
    });

    const completedIds = new Set(completions.map((c) => c.taskId));

    return res.json(tasks.map((task) => ({
      id: task.id,
      title: task.title,
      description: task.description,
      points: task.points,
      icon: task.icon,
      category: task.category,
      completed: completedIds.has(task.id),
    })));
  } catch {
    return res.status(500).json({ error: 'Failed to get tasks' });
  }
});

// Complete a task
router.post('/:taskId/complete', requireAuth, async (req: Request, res: Response) => {
  const today = new Date().toISOString().split('T')[0];

  try {
    const task = await prisma.dailyTask.findUnique({ where: { id: req.params.taskId } });
    if (!task) return res.status(404).json({ error: 'Task not found' });

    // Check already completed
    const existing = await prisma.taskCompletion.findUnique({
      where: {
        userId_taskId_date: {
          userId: req.userId!,
          taskId: task.id,
          date: today,
        },
      },
    });

    if (existing) {
      return res.status(409).json({ error: 'Task already completed today' });
    }

    await prisma.taskCompletion.create({
      data: { userId: req.userId!, taskId: task.id, date: today },
    });

    // Award points
    await prisma.user.update({
      where: { id: req.userId! },
      data: { points: { increment: task.points } },
    });

    return res.json({ success: true, pointsEarned: task.points });
  } catch {
    return res.status(500).json({ error: 'Failed to complete task' });
  }
});

export default router;
