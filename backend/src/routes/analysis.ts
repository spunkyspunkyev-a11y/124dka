import { Router, Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { requireAuth } from '../middleware/auth';
import { analyzeUser, predictHeight } from '../services/openai';

const router = Router();
const prisma = new PrismaClient();

// Analyze appearance
router.post('/analyze', requireAuth, async (req: Request, res: Response) => {
  const { photo, answers } = req.body;

  if (!answers || !Array.isArray(answers) || answers.length < 10) {
    return res.status(400).json({ error: 'Invalid test answers' });
  }

  try {
    const result = await analyzeUser({ testAnswers: answers, photoBase64: photo });

    // Save to DB
    await prisma.analysis.upsert({
      where: { userId: req.userId! },
      create: {
        userId: req.userId!,
        pslLevel: result.pslLevel,
        pslSubLevel: result.pslSubLevel,
        pslScore: result.pslScore,
        mindsetScore: result.mindsetScore,
        mindsetLabel: result.mindsetLabel,
        lifestyleScore: result.lifestyleScore,
        lifestyleLabel: result.lifestyleLabel,
        faceFatScore: result.faceFatScore,
        faceFatLabel: result.faceFatLabel,
        socialScore: result.socialScore,
        socialLabel: result.socialLabel,
        growthScore: result.growthScore,
        growthLabel: result.growthLabel,
        teaser: result.teaser,
        fullAnalysis: result.fullAnalysis,
        recommendations: result.recommendations,
        testAnswers: answers,
      },
      update: {
        pslLevel: result.pslLevel,
        pslSubLevel: result.pslSubLevel,
        pslScore: result.pslScore,
        mindsetScore: result.mindsetScore,
        mindsetLabel: result.mindsetLabel,
        lifestyleScore: result.lifestyleScore,
        lifestyleLabel: result.lifestyleLabel,
        faceFatScore: result.faceFatScore,
        faceFatLabel: result.faceFatLabel,
        socialScore: result.socialScore,
        socialLabel: result.socialLabel,
        growthScore: result.growthScore,
        growthLabel: result.growthLabel,
        teaser: result.teaser,
        fullAnalysis: result.fullAnalysis,
        recommendations: result.recommendations,
        testAnswers: answers,
      },
    });

    // Return formatted result
    const isPro = req.userTier === 'PRO';
    const isInvite = req.userTier === 'INVITE_BOOST' || isPro;

    return res.json({
      pslScore: {
        level: result.pslLevel,
        subLevel: isPro ? result.pslSubLevel : 'Mid',
        score: isInvite ? result.pslScore : Math.floor(result.pslScore),
        description: result.fullAnalysis,
      },
      mindset: {
        name: 'Mindset',
        score: isPro ? result.mindsetScore : 0,
        label: isPro ? result.mindsetLabel : '???',
        description: isPro ? result.mindsetDescription : 'Upgrade to reveal',
        tips: isPro ? result.mindsetTips : [],
      },
      lifestyle: {
        name: 'Lifestyle',
        score: isPro ? result.lifestyleScore : 0,
        label: isPro ? result.lifestyleLabel : '???',
        description: isPro ? result.lifestyleDescription : 'Upgrade to reveal',
        tips: isPro ? result.lifestyleTips : [],
      },
      faceFat: {
        name: 'Face Definition',
        score: isPro ? result.faceFatScore : 0,
        label: isPro ? result.faceFatLabel : '???',
        description: isPro ? result.faceFatDescription : 'Upgrade to reveal',
        tips: isPro ? result.faceFatTips : [],
      },
      socialAppeal: {
        name: 'Social Appeal',
        score: isPro ? result.socialScore : 0,
        label: isPro ? result.socialLabel : '???',
        description: isPro ? result.socialDescription : 'Upgrade to reveal',
        tips: isPro ? result.socialTips : [],
      },
      growthPotential: {
        name: 'Growth Potential',
        score: isPro ? result.growthScore : 0,
        label: isPro ? result.growthLabel : '???',
        description: isPro ? result.growthDescription : 'Upgrade to reveal',
        tips: isPro ? result.growthTips : [],
      },
      teaser: result.teaser,
      fullAnalysis: isPro ? result.fullAnalysis : null,
      recommendations: isPro ? result.recommendations : [],
    });
  } catch (err) {
    console.error('Analysis failed:', err);
    return res.status(500).json({ error: 'Analysis failed. Please try again.' });
  }
});

// Get existing result
router.get('/result', requireAuth, async (req: Request, res: Response) => {
  try {
    const analysis = await prisma.analysis.findUnique({ where: { userId: req.userId! } });
    if (!analysis) return res.json(null);

    const isPro = req.userTier === 'PRO';
    return res.json({
      pslScore: {
        level: analysis.pslLevel,
        subLevel: isPro ? analysis.pslSubLevel : 'Mid',
        score: analysis.pslScore,
        description: analysis.fullAnalysis,
      },
      mindset: {
        name: 'Mindset',
        score: isPro ? analysis.mindsetScore : 0,
        label: isPro ? analysis.mindsetLabel : '???',
        description: isPro ? '' : 'Upgrade to reveal',
        tips: [],
      },
      lifestyle: {
        name: 'Lifestyle',
        score: isPro ? analysis.lifestyleScore : 0,
        label: isPro ? analysis.lifestyleLabel : '???',
        description: isPro ? '' : 'Upgrade to reveal',
        tips: [],
      },
      faceFat: {
        name: 'Face Definition',
        score: isPro ? analysis.faceFatScore : 0,
        label: isPro ? analysis.faceFatLabel : '???',
        description: isPro ? '' : 'Upgrade to reveal',
        tips: [],
      },
      socialAppeal: {
        name: 'Social Appeal',
        score: isPro ? analysis.socialScore : 0,
        label: isPro ? analysis.socialLabel : '???',
        description: isPro ? '' : 'Upgrade to reveal',
        tips: [],
      },
      growthPotential: {
        name: 'Growth Potential',
        score: isPro ? analysis.growthScore : 0,
        label: isPro ? analysis.growthLabel : '???',
        description: isPro ? '' : 'Upgrade to reveal',
        tips: [],
      },
      teaser: analysis.teaser,
      fullAnalysis: isPro ? analysis.fullAnalysis : null,
      recommendations: isPro ? (analysis.recommendations as string[]) : [],
    });
  } catch {
    return res.status(500).json({ error: 'Failed to get analysis' });
  }
});

// Height prediction
router.post('/height', requireAuth, async (req: Request, res: Response) => {
  const { answers } = req.body;

  try {
    const result = await predictHeight(answers);

    await prisma.heightPrediction.upsert({
      where: { userId: req.userId! },
      create: {
        userId: req.userId!,
        predictedHeight: result.predictedHeight,
        confidence: result.confidence,
        factors: result.factors,
        answers: answers,
      },
      update: {
        predictedHeight: result.predictedHeight,
        confidence: result.confidence,
        factors: result.factors,
        answers: answers,
      },
    });

    return res.json(result);
  } catch {
    return res.status(500).json({ error: 'Height prediction failed' });
  }
});

export default router;
