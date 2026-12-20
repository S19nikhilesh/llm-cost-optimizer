import express from 'express';
import { Report } from '../models/Report.js';
import { Resvg } from '@resvg/resvg-js';

export const ogImageRouter = express.Router();

function formatMoney(n) {
  return `$${Number(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

ogImageRouter.get('/:id', async (req, res) => {
  try {
    const report = await Report.findById(req.params.id);
    if (!report) {
      return res.status(404).send('Report not found');
    }

    const savings = formatMoney(report.results.annualSavings);

    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <rect width="1200" height="630" fill="#18181b"/>
  <text x="80" y="160" font-family="Arial, sans-serif" font-size="40" fill="#a1a1aa">LLM Cost Optimizer</text>
  <text x="80" y="320" font-family="Arial, sans-serif" font-size="110" font-weight="bold" fill="#34d399">${savings}</text>
  <text x="80" y="400" font-family="Arial, sans-serif" font-size="44" fill="#e4e4e7">in annual LLM savings</text>
  <text x="80" y="560" font-family="Arial, sans-serif" font-size="30" fill="#71717a">See your report → llm-cost-optimizer</text>
</svg>`;

    const resvg = new Resvg(svg, { fitTo: { mode: 'width', value: 1200 } });
    const pngBuffer = resvg.render().asPng();

    res.setHeader('Content-Type', 'image/png');
    res.setHeader('Cache-Control', 'public, max-age=3600');
    return res.send(pngBuffer);
    
  } catch {
    return res.status(404).send('Report not found');
  }
});