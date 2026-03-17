# IQMaxx — Look Better. Think Smarter.

AI-powered appearance analysis & personal coaching mobile app for iOS and Android.

## Project Structure

```
├── mobile/          # React Native (Expo) mobile app
├── backend/         # Node.js + Express + Prisma API
└── admin/           # React admin panel (Vite)
```

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Mobile | React Native (Expo), TypeScript, Expo Router |
| Backend | Node.js, Express, TypeScript, Prisma |
| Database | PostgreSQL |
| AI | OpenAI GPT-4o Vision + GPT-4o-mini |
| Payments | RevenueCat (App Store + Google Play) |
| Notifications | Expo Push Notifications |
| Admin | React, Vite, TypeScript |

## Features

### Mobile App
- **PSL Score Analysis** — AI-powered appearance rating (Sub5 → Chad)
- **12-question Assessment** — Mindset, Lifestyle, Social Appeal, Growth Potential
- **Photo Analysis** — Face fat, jawline definition using GPT-4o Vision
- **AI Coach** — Unlimited chat for Pro users
- **Daily Tasks** — Gamified habit system with points & streaks
- **Lux Guides** — Premium content library (screen capture protected)
- **Height Predictor** — AI-powered height prediction
- **Daily Lux Tips** — Personalized daily micro-advice

### Subscription Tiers
| Feature | Basic | Invite Boost | Pro |
|---------|-------|--------------|-----|
| Assessment test | ✓ | ✓ | ✓ |
| Photo upload | ✓ | ✓ | ✓ |
| PSL Score | Hidden | Sub5–Chad | Low/Mid/High |
| Category scores | ✗ | ✗ | ✓ |
| AI Coach | ✗ | ✗ | ✓ |
| Full guides | ✗ | Basic only | ✓ |
| Daily tasks | ✗ | ✗ | ✓ |
| Height predictor | Review required | ✓ | ✓ |

### Pricing
- **Yearly**: $39.99/year ($0.77/week)
- **Monthly**: $7.99/month

### Admin Panel
- User management & tier control
- Guide creation & management
- Daily task configuration
- Promo code system
- Subscription tracking (with IP logging)
- Push notification sending
- Statistics dashboard

## Quick Start

### Backend
```bash
cd backend
cp .env.example .env
# Fill in DATABASE_URL, JWT_SECRET, OPENAI_API_KEY
npm install
npx prisma migrate deploy
npm run dev
```

### Mobile
```bash
cd mobile
npm install
npx expo start
```

### Admin
```bash
cd admin
npm install
# Create .env with VITE_API_URL and VITE_ADMIN_KEY
npm run dev
```

## Security Features
- **Montenegro blocking** — Subscription purchases blocked for ME country code
- **IP tracking** — All subscription purchases logged with IP + country
- **Screen capture prevention** — Guides section prevents screenshots/recording
- **JWT authentication** — Secure token-based auth
- **Rate limiting** — API endpoints protected against abuse

## Localization
Supported: 🇺🇸 English, 🇩🇪 German, 🇫🇷 French, 🇪🇸 Spanish, 🇸🇦 Arabic, 🇷🇸 Serbian, 🇵🇱 Polish, 🇧🇷 Portuguese

## Environment Variables

### Backend (.env)
```
DATABASE_URL=postgresql://...
JWT_SECRET=your-secret
OPENAI_API_KEY=sk-...
ADMIN_KEY=your-admin-key
PORT=3000
```

### Mobile (.env)
```
EXPO_PUBLIC_API_URL=https://api.iqmaxx.app
```

### Admin (.env)
```
VITE_API_URL=https://api.iqmaxx.app/api
VITE_ADMIN_KEY=your-admin-key
```
