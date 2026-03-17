import OpenAI from 'openai';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export interface AnalysisInput {
  testAnswers: number[]; // 12 answers, 0-3 each
  photoBase64?: string;
}

export interface AnalysisOutput {
  pslLevel: string;
  pslSubLevel: string;
  pslScore: number;
  mindsetScore: number;
  mindsetLabel: string;
  mindsetDescription: string;
  lifestyleScore: number;
  lifestyleLabel: string;
  lifestyleDescription: string;
  faceFatScore: number;
  faceFatLabel: string;
  faceFatDescription: string;
  socialScore: number;
  socialLabel: string;
  socialDescription: string;
  growthScore: number;
  growthLabel: string;
  growthDescription: string;
  teaser: string;
  fullAnalysis: string;
  recommendations: string[];
  mindsetTips: string[];
  lifestyleTips: string[];
  faceFatTips: string[];
  socialTips: string[];
  growthTips: string[];
}

const MINDSET_LABELS: Record<string, string> = {
  '0-3': 'Unfocused',
  '4-5': 'Developing',
  '6-7': 'Balanced',
  '8-9': 'Strong Mindset',
  '10': 'Iron Mindset',
};

const LIFESTYLE_LABELS: Record<string, string> = {
  '0-3': 'Unhealthy',
  '4-5': 'Average',
  '6-7': 'Improving',
  '8-9': 'Optimized',
  '10': 'Peak Lifestyle',
};

const PSL_LEVELS = ['Sub5', 'LTN', 'MTN', 'HTN', 'Chadlite', 'Chad'];

function getLabel(score: number, labels: Record<string, string>): string {
  if (score <= 3) return labels['0-3'];
  if (score <= 5) return labels['4-5'];
  if (score <= 7) return labels['6-7'];
  if (score <= 9) return labels['8-9'];
  return labels['10'];
}

function getPSLLevel(score: number): { level: string; subLevel: string } {
  if (score < 2) return { level: 'Sub5', subLevel: 'Mid' };
  if (score < 3) return { level: 'Sub5', subLevel: 'High' };
  if (score < 4) return { level: 'LTN', subLevel: 'Low' };
  if (score < 4.5) return { level: 'LTN', subLevel: 'Mid' };
  if (score < 5) return { level: 'LTN', subLevel: 'High' };
  if (score < 5.5) return { level: 'MTN', subLevel: 'Low' };
  if (score < 6) return { level: 'MTN', subLevel: 'Mid' };
  if (score < 6.5) return { level: 'MTN', subLevel: 'High' };
  if (score < 7) return { level: 'HTN', subLevel: 'Low' };
  if (score < 7.5) return { level: 'HTN', subLevel: 'Mid' };
  if (score < 8) return { level: 'HTN', subLevel: 'High' };
  if (score < 8.5) return { level: 'Chadlite', subLevel: 'Low' };
  if (score < 9) return { level: 'Chadlite', subLevel: 'Mid' };
  if (score < 9.5) return { level: 'Chadlite', subLevel: 'High' };
  if (score < 9.8) return { level: 'Chad', subLevel: 'Low' };
  return { level: 'Chad', subLevel: 'Mid' };
}

// Calculate scores from test answers (indices 0-11)
function calculateScoresFromAnswers(answers: number[]): {
  mindset: number;
  lifestyle: number;
  social: number;
  growth: number;
} {
  // Q1-Q3: mindset (answers 0-2)
  const mindsetRaw = (answers[0] || 0) + (answers[1] || 0) + (answers[2] || 0);
  const mindset = Math.round((mindsetRaw / 9) * 10 * 10) / 10;

  // Q4-Q7: lifestyle (answers 3-6)
  const lifestyleRaw = (answers[3] || 0) + (answers[4] || 0) + (answers[5] || 0) + (answers[6] || 0);
  const lifestyle = Math.round((lifestyleRaw / 12) * 10 * 10) / 10;

  // Q8-Q10: social appeal (answers 7-9)
  const socialRaw = (answers[7] || 0) + (answers[8] || 0) + (answers[9] || 0);
  const social = Math.round((socialRaw / 9) * 10 * 10) / 10;

  // Q11-Q12: growth (answers 10-11)
  const growthRaw = (answers[10] || 0) + (answers[11] || 0);
  const growth = Math.round((growthRaw / 6) * 10 * 10) / 10;

  return { mindset, lifestyle, social, growth };
}

export async function analyzeUser(input: AnalysisInput): Promise<AnalysisOutput> {
  const { testAnswers, photoBase64 } = input;
  const scores = calculateScoresFromAnswers(testAnswers);

  // Build photo analysis prompt if photo provided
  let photoInsight = '';
  if (photoBase64) {
    try {
      const visionResponse = await openai.chat.completions.create({
        model: 'gpt-4o',
        messages: [
          {
            role: 'user',
            content: [
              {
                type: 'text',
                text: `You are an objective appearance analyst for IQMaxx app. Analyze this face photo and provide:
1. Face fat score (0-10): Jawline definition, facial fat distribution, cheekbone visibility
2. Overall facial attractiveness impression (be HONEST, not flattering)
3. Key facial strengths (max 2)
4. Key areas for improvement (max 3)

Be direct and objective. Do not sugarcoat. Respond in JSON format:
{"faceFatScore": number, "facialImpression": "string", "strengths": ["string"], "improvements": ["string"]}`,
              },
              {
                type: 'image_url',
                image_url: {
                  url: `data:image/jpeg;base64,${photoBase64}`,
                  detail: 'low',
                },
              },
            ],
          },
        ],
        max_tokens: 400,
        response_format: { type: 'json_object' },
      });

      const visionData = JSON.parse(visionResponse.choices[0].message.content || '{}');
      photoInsight = JSON.stringify(visionData);
    } catch (err) {
      console.error('Vision analysis failed:', err);
    }
  }

  // Calculate face fat score
  let faceFatScore = 5.0; // default
  if (photoInsight) {
    try {
      const parsed = JSON.parse(photoInsight);
      faceFatScore = parsed.faceFatScore || 5.0;
    } catch {}
  } else {
    // Estimate from lifestyle score (better lifestyle = leaner face)
    faceFatScore = Math.round((scores.lifestyle * 0.7 + 3) * 10) / 10;
  }

  // Calculate overall PSL score
  const pslScore = Math.round(
    (scores.mindset * 0.2 + scores.lifestyle * 0.25 + faceFatScore * 0.3 + scores.social * 0.15 + scores.growth * 0.1) * 10
  ) / 10;

  const { level: pslLevel, subLevel: pslSubLevel } = getPSLLevel(pslScore);

  // Get AI-generated personalized recommendations
  const prompt = `You are IQMaxx AI Coach. Provide honest, direct analysis for a user.

User scores:
- Mindset: ${scores.mindset}/10
- Lifestyle: ${scores.lifestyle}/10
- Face Fat/Definition: ${faceFatScore}/10
- Social Appeal: ${scores.social}/10
- Growth Potential: ${scores.growth}/10
- PSL Level: ${pslLevel} (${pslSubLevel})
${photoInsight ? `- Photo analysis: ${photoInsight}` : ''}

Provide a JSON response with:
{
  "teaser": "1-sentence honest teaser (e.g., 'Around MTN with visible potential')",
  "fullAnalysis": "3-4 sentence comprehensive honest analysis",
  "recommendations": ["top 3 priority improvements"],
  "mindsetTips": ["3 specific mindset tips"],
  "lifestyleTips": ["3 specific lifestyle tips"],
  "faceFatTips": ["3 specific face definition tips"],
  "socialTips": ["3 specific social confidence tips"],
  "growthTips": ["3 specific growth tips"],
  "mindsetDescription": "1 sentence",
  "lifestyleDescription": "1 sentence",
  "faceFatDescription": "1 sentence",
  "socialDescription": "1 sentence",
  "growthDescription": "1 sentence"
}

Be HONEST and DIRECT. Do not flatter. Give actionable, specific advice.`;

  const response = await openai.chat.completions.create({
    model: 'gpt-4o-mini',
    messages: [{ role: 'user', content: prompt }],
    max_tokens: 1000,
    response_format: { type: 'json_object' },
  });

  const aiData = JSON.parse(response.choices[0].message.content || '{}');

  return {
    pslLevel,
    pslSubLevel,
    pslScore,
    mindsetScore: scores.mindset,
    mindsetLabel: getLabel(scores.mindset, MINDSET_LABELS),
    mindsetDescription: aiData.mindsetDescription || '',
    lifestyleScore: scores.lifestyle,
    lifestyleLabel: getLabel(scores.lifestyle, LIFESTYLE_LABELS),
    lifestyleDescription: aiData.lifestyleDescription || '',
    faceFatScore,
    faceFatLabel: getFaceFatLabel(faceFatScore),
    faceFatDescription: aiData.faceFatDescription || '',
    socialScore: scores.social,
    socialLabel: getSocialLabel(scores.social),
    socialDescription: aiData.socialDescription || '',
    growthScore: scores.growth,
    growthLabel: getGrowthLabel(scores.growth),
    growthDescription: aiData.growthDescription || '',
    teaser: aiData.teaser || `Around ${pslLevel} — visible potential detected`,
    fullAnalysis: aiData.fullAnalysis || '',
    recommendations: aiData.recommendations || [],
    mindsetTips: aiData.mindsetTips || [],
    lifestyleTips: aiData.lifestyleTips || [],
    faceFatTips: aiData.faceFatTips || [],
    socialTips: aiData.socialTips || [],
    growthTips: aiData.growthTips || [],
  };
}

function getFaceFatLabel(score: number): string {
  if (score <= 3) return 'Puffy';
  if (score <= 5) return 'Average';
  if (score <= 7) return 'Lean';
  if (score <= 9) return 'Defined';
  return 'Sculpted';
}

function getSocialLabel(score: number): string {
  if (score <= 3) return 'Reserved';
  if (score <= 5) return 'Approachable';
  if (score <= 7) return 'Charming';
  if (score <= 9) return 'Magnetic';
  return 'Charismatic Apex';
}

function getGrowthLabel(score: number): string {
  if (score <= 3) return 'Low Drive';
  if (score <= 5) return 'Awakening';
  if (score <= 7) return 'Committed';
  if (score <= 9) return 'High Potential';
  return 'Transformative';
}

export async function chatWithCoach(
  message: string,
  history: { role: string; content: string }[],
  userContext: {
    name?: string;
    pslLevel?: string;
    mindsetScore?: number;
    lifestyleScore?: number;
  }
): Promise<string> {
  const systemPrompt = `You are IQMaxx AI Coach — a direct, motivating, and knowledgeable personal appearance & lifestyle coach.

User context:
- Name: ${userContext.name || 'User'}
- PSL Level: ${userContext.pslLevel || 'Unknown'}
- Mindset score: ${userContext.mindsetScore || 'Unknown'}/10
- Lifestyle score: ${userContext.lifestyleScore || 'Unknown'}/10

Your personality:
- Direct and honest (no sugarcoating)
- Evidence-based advice
- Brief, actionable responses (max 150 words)
- Occasionally motivating but never sycophantic
- Expert in: grooming, skincare, nutrition, fitness, style, posture, haircuts, confidence

Always give specific, actionable advice. Never give vague or generic responses.`;

  const messages = [
    { role: 'system' as const, content: systemPrompt },
    ...history.slice(-10).map((m) => ({
      role: m.role as 'user' | 'assistant',
      content: m.content,
    })),
    { role: 'user' as const, content: message },
  ];

  const response = await openai.chat.completions.create({
    model: 'gpt-4o-mini',
    messages,
    max_tokens: 300,
    temperature: 0.7,
  });

  return response.choices[0].message.content || 'Sorry, I could not generate a response.';
}

export async function generateDailyTip(pslLevel?: string, scores?: Record<string, number>): Promise<string> {
  const tips = [
    'Cut sodium today — your face will thank you tomorrow.',
    'Jawline grows in silence, not in selfies.',
    'Drink water, not excuses.',
    'Style is 80% fit and 20% attitude.',
    'Sleep is free HGH. Use it.',
    'Confidence is built through kept promises to yourself.',
    'The man in the mirror is your only real competition.',
    'Cold showers aren\'t easy — that\'s the point.',
    'Posture is the cheapest upgrade available to you.',
    'Your skin is a reflection of your sleep and diet.',
  ];
  const index = new Date().getDate() % tips.length;
  return tips[index];
}

export async function predictHeight(answers: number[]): Promise<{
  predictedHeight: number;
  confidence: number;
  factors: string[];
}> {
  const prompt = `You are a medical height prediction specialist. Based on these answers, predict height potential.

Answers (each 0-4 scale):
- Age group: ${answers[0]} (0=<14, 1=14-16, 2=17-18, 3=19-21, 4=22-25, 5=26+)
- Father height: ${answers[1]} (0=<168cm, 1=168-175, 2=175-183, 3=183-190, 4=190+)
- Mother height: ${answers[2]} (0=<155cm, 1=155-163, 2=163-168, 3=168-173, 4=173+)
- Sleep quality: ${answers[3]} (0=very poor, 4=excellent)
- Nutrition: ${answers[4]} (0=very poor, 4=excellent)
- Activity level: ${answers[5]} (0=sedentary, 4=very active)
- Puberty timing: ${answers[6]} (0=very early, 4=late)
- Current height: ${answers[7]} (0=<165cm, 1=165-173, 2=173-180, 3=180-188, 4=188+)

Provide a JSON response:
{
  "predictedHeight": number (in cm, realistic based on genetics),
  "confidence": number (0-100, based on age - higher if still growing),
  "factors": ["key factors affecting prediction"]
}

Be realistic. If person is 26+, predicted height ≈ current height.`;

  const response = await openai.chat.completions.create({
    model: 'gpt-4o-mini',
    messages: [{ role: 'user', content: prompt }],
    max_tokens: 300,
    response_format: { type: 'json_object' },
  });

  const data = JSON.parse(response.choices[0].message.content || '{}');
  return {
    predictedHeight: data.predictedHeight || 175,
    confidence: data.confidence || 50,
    factors: data.factors || [],
  };
}
