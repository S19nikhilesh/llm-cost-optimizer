import express from 'express';
import { intakeRouter } from './routes/intake.js';
import { leadRouter } from './routes/lead.js';
import { resetRateLimiter } from './middleware/rateLimiter.js';

export { resetRateLimiter };

export function createApp() {
  const app = express();
  app.use(express.json());
  app.use('/api/intake', intakeRouter);
  app.use('/api/lead', leadRouter);
  return app;
}