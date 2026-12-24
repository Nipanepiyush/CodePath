import 'dotenv/config';
import http from 'http';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import rateLimit from 'express-rate-limit';

import { connectDB } from './config/db.js';
import { createCorsOptions } from './config/corsConfig.js';
import { initSocket } from './config/socket.js';
import { seedDatabase } from './utils/seedData.js';
import { startReminderScheduler } from './services/reminderScheduler.js';
import { verifyCsrf } from './middleware/authMiddleware.js';
import { notFound, errorHandler } from './middleware/errorMiddleware.js';

import authRoutes from './routes/authRoutes.js';
import userRoutes from './routes/userRoutes.js';
import courseRoutes from './routes/courseRoutes.js';
import lessonRoutes from './routes/lessonRoutes.js';
import progressRoutes from './routes/progressRoutes.js';
import quizRoutes from './routes/quizRoutes.js';
import dashboardRoutes from './routes/dashboardRoutes.js';
import aiRoutes from './routes/aiRoutes.js';
import codingRoutes from './routes/codingRoutes.js';
import notificationRoutes from './routes/notificationRoutes.js';
import questionRoutes from './routes/questionRoutes.js';
import learningRoutes from './routes/learningRoutes.js';
import referenceRoutes from './routes/referenceRoutes.js';

const app = express();
const httpServer = http.createServer(app);
const PORT = process.env.PORT || 5000;

// Trust reverse proxy (Render / Vercel / Nginx) for accurate IPs and HTTPS cookies
app.set('trust proxy', 1);

// Security & parsing middleware
app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
  })
);
app.use(cors(createCorsOptions()));
app.use(cookieParser());
app.use(express.json({ limit: '1mb' }));

// General API rate limit
app.use(
  '/api',
  rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 300,
    standardHeaders: true,
    legacyHeaders: false,
  })
);

// CSRF protection for cookie-authenticated mutating requests
app.use('/api', verifyCsrf);

// Health check
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', service: 'CodePath API' });
});

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/courses', courseRoutes);
app.use('/api/lessons', lessonRoutes);
app.use('/api/progress', progressRoutes);
app.use('/api/quizzes', quizRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/ai', aiRoutes);
app.use('/api/coding', codingRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/questions', questionRoutes);
app.use('/api/learning', learningRoutes);
app.use('/api/references', referenceRoutes);

// Error handling
app.use(notFound);
app.use(errorHandler);

async function startServer() {
  await connectDB();
  await seedDatabase();
  initSocket(httpServer);
  startReminderScheduler();
  httpServer.listen(PORT, () => {
    console.log(`CodePath server running on port ${PORT}`);
  });
}

startServer();
