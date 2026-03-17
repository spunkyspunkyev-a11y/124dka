export const Config = {
  API_URL: process.env.EXPO_PUBLIC_API_URL || 'https://api.iqmaxx.app',
  OPENAI_API_KEY: process.env.EXPO_PUBLIC_OPENAI_KEY || '',
  REVENUECAT_IOS_KEY: process.env.EXPO_PUBLIC_RC_IOS || '',
  REVENUECAT_ANDROID_KEY: process.env.EXPO_PUBLIC_RC_ANDROID || '',

  SUBSCRIPTION_IDS: {
    YEARLY: 'iqmaxx_yearly_3999', // $39.99/year = $0.77/week
    MONTHLY: 'iqmaxx_monthly_799', // $7.99/month
  },

  INVITE_REQUIRED: 2, // Number of referrals for Invite Boost tier
  BLOCKED_COUNTRIES: ['ME'], // Montenegro ISO code

  PSL_LEVELS: ['Sub5', 'LTN', 'MTN', 'HTN', 'Chadlite', 'Chad'] as const,
  PSL_SUB_LEVELS: ['Low', 'Mid', 'High'] as const,
};
