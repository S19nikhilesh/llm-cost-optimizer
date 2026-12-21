import express from 'express';
import { Report } from '../models/Report.js';

export const reportPageRouter = express.Router();

function formatMoney(n) {
  return `$${Number(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

reportPageRouter.get('/:id', async (req, res) => {
  const FRONTEND_URL = process.env.FRONTEND_URL || 'https://llm-cost-optimizer-pearl.vercel.app';
  const API_URL = process.env.API_URL || 'https://llm-cost-optimizer-api-kxcj.onrender.com';

  try {
    const report = await Report.findById(req.params.id);
    if (!report) return res.status(404).send('Report not found');

    const id = report._id.toString();
    const savings = formatMoney(report.results.annualSavings);
    const monthly = formatMoney(report.results.totalSavings);
    const title = `Save ${savings}/year on LLM API costs`;
    const description = `This workload can save ${monthly}/month. See the breakdown.`;
    const ogImage = `${API_URL}/api/og-image/${id}.png`;
    const pageUrl = `${FRONTEND_URL}/report/${id}`;

    const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>${title}</title>
  <meta name="description" content="${description}" />
  <meta property="og:title" content="${title}" />
  <meta property="og:description" content="${description}" />
  <meta property="og:url" content="${pageUrl}" />
  <meta property="og:type" content="website" />
  <meta property="og:image" content="${ogImage}" />
  <meta property="og:image:type" content="image/png" />
  <meta property="og:image:width" content="1200" />
  <meta property="og:image:height" content="630" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="${title}" />
  <meta name="twitter:description" content="${description}" />
  <meta name="twitter:image" content="${ogImage}" />
</head>
<body>
  <p>Loading report… <a href="${FRONTEND_URL}/report-view/${id}">Open the report</a></p>
  <script>window.location.replace("${FRONTEND_URL}/report-view/${id}");</script>
</body>
</html>`;

    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    return res.send(html);
  } catch {
    return res.status(404).send('Report not found');
  }
});