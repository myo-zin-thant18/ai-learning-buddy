import express, { Express, Request, Response, NextFunction } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import authRoutes from './api/auth.routes.js';
import profileRoutes from './api/profile.routes.js';
import chatRoutes from './api/chat.routes.js';
import quizRoutes from './api/quiz.routes.js';
import aiRoutes from './api/ai.routes.js';

const app = express();

// Security middleware
app.use(helmet());

// CORS configuration
app.use(
  cors({
    origin: process.env.FRONTEND_URL || 'http://localhost:5173',
    credentials: true,
  })
);

// Body parsing middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Health check endpoint
app.get('/health', (_req: Request, res: Response): void => {
  res.json({
    ok: true,
    ts: new Date().toISOString(),
    service: 'ai-language-learning-backend',
    version: '0.1.0',
  });
});

// API routes
app.use('/auth', authRoutes);
app.use('/', profileRoutes); // Profile routes are at root level (/me/profile)
app.use('/chat', chatRoutes);
app.use('/quiz', quizRoutes);
app.use('/ai', aiRoutes);

// 404 handler
app.use('*', (_req: Request, res: Response): void => {
  res.status(404).json({
    error: 'Not Found',
    message: 'The requested resource was not found on this server',
  });
});

// Error handler
app.use((err: Error, _req: Request, res: Response, _next: NextFunction): void => {
  console.error('Unhandled error:', err);
  res.status(500).json({
    error: 'Internal Server Error',
    message: 'An unexpected error occurred',
  });
});

export default app;
