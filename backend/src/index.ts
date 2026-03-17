import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import rateLimit from 'express-rate-limit';

import authRoutes from './routes/auth';
import analysisRoutes from './routes/analysis';
import coachRoutes from './routes/coach';
import guidesRoutes from './routes/guides';
import tasksRoutes from './routes/tasks';
import subscriptionRoutes from './routes/subscriptions';
import inviteRoutes from './routes/invites';
import notificationRoutes from './routes/notifications';
import usersRoutes from './routes/users';
import adminRoutes from './routes/admin';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// CORS
app.use(cors({
  origin: process.env.ALLOWED_ORIGINS?.split(',') || '*',
  credentials: true,
}));

// Body parsing
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// IP logging middleware
app.use((req, res, next) => {
  req.clientIp = req.headers['x-forwarded-for'] as string || req.socket.remoteAddress || '';
  next();
});

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: { error: 'Too many requests, please try again later.' },
});
app.use('/api/', limiter);

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: { error: 'Too many auth attempts.' },
});

// Routes
app.use('/api/auth', authLimiter, authRoutes);
app.use('/api/analysis', analysisRoutes);
app.use('/api/coach', coachRoutes);
app.use('/api/guides', guidesRoutes);
app.use('/api/tasks', tasksRoutes);
app.use('/api/subscriptions', subscriptionRoutes);
app.use('/api/invites', inviteRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/users', usersRoutes);
app.use('/api/admin', adminRoutes);

// Health check
app.get('/health', (_, res) => res.json({ status: 'ok', timestamp: new Date().toISOString() }));

// 404
app.use((req, res) => {
  res.status(404).json({ error: 'Not found' });
});

// Error handler
app.use((err: Error, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Internal server error' });
});

app.listen(PORT, () => {
  console.log(`IQMaxx API running on port ${PORT}`);
});

// Extend Express Request type
declare global {
  namespace Express {
    interface Request {
      clientIp: string;
      userId?: string;
      userTier?: string;
    }
  }
}
