import express from 'express';
import cors from 'cors'
import { intakeRouter } from './routes/intake.js';
import { leadRouter } from './routes/lead.js';
import { modelsRouter } from './routes/models.js';
import { optimizeRouter } from './routes/optimize.js';
import { resetRateLimiter } from './middleware/rateLimiter.js';
import { reportRouter } from './routes/report.js';
import { ogImageRouter } from './routes/ogImage.js';
import { reportPageRouter } from './routes/reportPage.js';

export { resetRateLimiter };

export function createApp() {
  const app = express();
  app.use(cors());
  app.use(express.json());
  app.get('/', (req, res) => {
    res.status(200).json({ ok: true, status: 'healthy' });
  });
  app.use('/api/intake', intakeRouter);
  app.use('/api/lead', leadRouter);
  app.use('/api/models', modelsRouter);
  app.use('/api/optimize', optimizeRouter);
  app.use('/api/report', reportRouter);
  app.use('/api/og-image', ogImageRouter);
  app.use('/report-page', reportPageRouter);

  return app;
} 