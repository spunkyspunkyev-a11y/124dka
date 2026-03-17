export type PSLLevel = 'Sub5' | 'LTN' | 'MTN' | 'HTN' | 'Chadlite' | 'Chad';
export type PSLSubLevel = 'Low' | 'Mid' | 'High';
export type SubscriptionTier = 'basic' | 'invite_boost' | 'pro';

export interface PSLScore {
  level: PSLLevel;
  subLevel: PSLSubLevel;
  score: number; // 0-10
  description: string;
}

export interface CategoryScore {
  name: string;
  score: number; // 0-10
  label: string;
  description: string;
  tips?: string[];
}

export interface AnalysisResult {
  pslScore: PSLScore;
  mindset: CategoryScore;
  lifestyle: CategoryScore;
  faceFat: CategoryScore;
  socialAppeal: CategoryScore;
  growthPotential: CategoryScore;
  teaser: string;
  fullAnalysis?: string;
  recommendations?: string[];
}

export interface User {
  id: string;
  email: string;
  name?: string;
  photoUrl?: string;
  tier: SubscriptionTier;
  inviteCode: string;
  inviteCount: number;
  testAnswers?: number[];
  analysisResult?: AnalysisResult;
  points: number;
  streak: number;
  lastActive?: string;
  heightPrediction?: HeightPrediction;
  createdAt: string;
}

export interface HeightPrediction {
  predictedHeight: number; // in cm
  unit: 'cm' | 'ft';
  confidence: number; // 0-100%
  factors: string[];
}

export interface DailyTask {
  id: string;
  title: string;
  description: string;
  points: number;
  completed: boolean;
  icon: string;
  category: 'fitness' | 'nutrition' | 'mindset' | 'grooming' | 'sleep';
}

export interface Guide {
  id: string;
  title: string;
  content: string;
  category: string;
  tier: SubscriptionTier;
  imageUrl?: string;
  readTime: number; // minutes
  tags: string[];
  createdAt: string;
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  unlocked: boolean;
  unlockedAt?: string;
  points: number;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
}

export interface TestQuestion {
  id: number;
  text: string;
  options: string[];
  category: 'mindset' | 'lifestyle' | 'social_appeal' | 'growth_potential';
  scores: number[]; // score for each option (0-3)
}

export interface HeightQuestion {
  id: number;
  text: string;
  options: string[];
  type: 'height' | 'genetics' | 'lifestyle';
}
