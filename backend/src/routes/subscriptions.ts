import { Router, Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { requireAuth } from '../middleware/auth';

const router = Router();
const prisma = new PrismaClient();

// Blocked countries (ISO 2-letter codes)
const BLOCKED_COUNTRIES = ['ME']; // Montenegro

async function getCountryFromIP(ip: string): Promise<string | null> {
  try {
    // In production, use a geo-IP service like MaxMind or ip-api.com
    const response = await fetch(`http://ip-api.com/json/${ip}?fields=countryCode`);
    const data = await response.json() as { countryCode: string };
    return data.countryCode || null;
  } catch {
    return null;
  }
}

// Verify subscription purchase
router.post('/verify', requireAuth, async (req: Request, res: Response) => {
  const { platform, receipt, productId } = req.body;
  const ip = req.clientIp;

  // Check country restriction
  const country = await getCountryFromIP(ip);
  if (country && BLOCKED_COUNTRIES.includes(country)) {
    return res.status(403).json({
      error: 'Subscriptions are not available in your region.',
      code: 'REGION_BLOCKED',
    });
  }

  try {
    // In production: verify with App Store / Google Play APIs
    // For now, record the subscription
    const subscription = await prisma.subscription.create({
      data: {
        userId: req.userId!,
        platform: platform || 'unknown',
        productId: productId || 'unknown',
        receipt: receipt || 'verified',
        status: 'active',
        ipAddress: ip,
        country: country || undefined,
        expiresAt: productId?.includes('monthly')
          ? new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
          : new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
      },
    });

    // Upgrade user to Pro
    await prisma.user.update({
      where: { id: req.userId! },
      data: { tier: 'PRO', ipAddress: ip, country: country || undefined },
    });

    return res.json({
      tier: 'pro',
      expiresAt: subscription.expiresAt,
      subscriptionId: subscription.id,
    });
  } catch (err) {
    console.error('Subscription verification failed:', err);
    return res.status(500).json({ error: 'Subscription verification failed' });
  }
});

// Apply promo code
router.post('/promo', requireAuth, async (req: Request, res: Response) => {
  const { code } = req.body;

  if (!code?.trim()) {
    return res.status(400).json({ error: 'Promo code required' });
  }

  try {
    const promo = await prisma.promoCode.findUnique({ where: { code: code.toUpperCase() } });

    if (!promo || !promo.active) {
      return res.status(404).json({ error: 'Invalid or expired promo code' });
    }

    if (promo.expiresAt && promo.expiresAt < new Date()) {
      return res.status(410).json({ error: 'Promo code has expired' });
    }

    if (promo.usedCount >= promo.maxUses) {
      return res.status(410).json({ error: 'Promo code usage limit reached' });
    }

    // Increment usage
    await prisma.promoCode.update({
      where: { id: promo.id },
      data: { usedCount: promo.usedCount + 1 },
    });

    return res.json({
      discount: promo.value,
      type: promo.type, // percent | amount
      code: promo.code,
    });
  } catch {
    return res.status(500).json({ error: 'Failed to apply promo code' });
  }
});

// Get subscription status
router.get('/status', requireAuth, async (req: Request, res: Response) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.userId! },
      select: { tier: true },
    });
    const active = await prisma.subscription.findFirst({
      where: {
        userId: req.userId!,
        status: 'active',
        expiresAt: { gt: new Date() },
      },
      orderBy: { createdAt: 'desc' },
    });

    return res.json({
      tier: user?.tier?.toLowerCase() || 'basic',
      hasActiveSubscription: !!active,
      expiresAt: active?.expiresAt || null,
    });
  } catch {
    return res.status(500).json({ error: 'Failed to get subscription status' });
  }
});

export default router;
