import { Router, Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { PrismaClient } from '@prisma/client';
import { body, validationResult } from 'express-validator';
import { nanoid } from 'nanoid';
import { requireAuth } from '../middleware/auth';

const router = Router();
const prisma = new PrismaClient();

const JWT_SECRET = process.env.JWT_SECRET || 'iqmaxx-secret-key-change-in-prod';
const JWT_EXPIRES = '30d';

function generateToken(userId: string): string {
  return jwt.sign({ userId }, JWT_SECRET, { expiresIn: JWT_EXPIRES });
}

function generateInviteCode(): string {
  return nanoid(8).toUpperCase();
}

// Register
router.post(
  '/register',
  [
    body('email').isEmail().normalizeEmail(),
    body('password').isLength({ min: 6 }),
    body('name').trim().notEmpty(),
  ],
  async (req: Request, res: Response) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { email, password, name, referralCode } = req.body;

    try {
      const existing = await prisma.user.findUnique({ where: { email } });
      if (existing) {
        return res.status(409).json({ message: 'Email already registered' });
      }

      const hashed = await bcrypt.hash(password, 12);
      const inviteCode = generateInviteCode();

      const user = await prisma.user.create({
        data: {
          email,
          password: hashed,
          name,
          inviteCode,
          ipAddress: req.clientIp,
        },
        select: {
          id: true, email: true, name: true, tier: true,
          inviteCode: true, inviteCount: true, points: true,
          streak: true, photoUrl: true, createdAt: true,
        },
      });

      // Handle referral
      if (referralCode) {
        const referrer = await prisma.user.findUnique({ where: { inviteCode: referralCode } });
        if (referrer) {
          await prisma.invite.create({
            data: {
              senderId: referrer.id,
              receiverId: user.id,
              code: referralCode,
            },
          });
          const newCount = referrer.inviteCount + 1;
          const newTier = newCount >= 2 ? 'INVITE_BOOST' : referrer.tier;
          await prisma.user.update({
            where: { id: referrer.id },
            data: { inviteCount: newCount, tier: newTier as any },
          });
        }
      }

      const token = generateToken(user.id);
      return res.status(201).json({ user: { ...user, tier: user.tier.toLowerCase() }, token });
    } catch (err) {
      console.error(err);
      return res.status(500).json({ message: 'Registration failed' });
    }
  }
);

// Login
router.post(
  '/login',
  [
    body('email').isEmail().normalizeEmail(),
    body('password').notEmpty(),
  ],
  async (req: Request, res: Response) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { email, password } = req.body;

    try {
      const user = await prisma.user.findUnique({ where: { email } });
      if (!user) {
        return res.status(401).json({ message: 'Invalid credentials' });
      }

      const valid = await bcrypt.compare(password, user.password);
      if (!valid) {
        return res.status(401).json({ message: 'Invalid credentials' });
      }

      // Update IP and last active
      await prisma.user.update({
        where: { id: user.id },
        data: { lastActive: new Date(), ipAddress: req.clientIp },
      });

      const token = generateToken(user.id);
      const { password: _, ...userWithoutPassword } = user;
      return res.json({ user: { ...userWithoutPassword, tier: user.tier.toLowerCase() }, token });
    } catch (err) {
      console.error(err);
      return res.status(500).json({ message: 'Login failed' });
    }
  }
);

// Get current user
router.get('/me', requireAuth, async (req: Request, res: Response) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.userId },
      select: {
        id: true, email: true, name: true, tier: true,
        inviteCode: true, inviteCount: true, points: true,
        streak: true, photoUrl: true, createdAt: true,
      },
    });
    if (!user) return res.status(404).json({ message: 'User not found' });
    return res.json({ ...user, tier: user.tier.toLowerCase() });
  } catch {
    return res.status(500).json({ message: 'Failed to get user' });
  }
});

// Logout
router.post('/logout', requireAuth, async (req: Request, res: Response) => {
  return res.json({ success: true });
});

export default router;
