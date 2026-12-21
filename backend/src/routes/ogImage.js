import express from 'express';
import { createRequire } from 'node:module';
import { Resvg } from '@resvg/resvg-js';
import { Report } from '../models/Report.js';

export const ogImageRouter = express.Router();

// Fonts ship with the app: a server may not have Arial, and text would render blank.
const require = createRequire(import.meta.url);
const FONT_FILES = [
  require.resolve('dejavu-fonts-ttf/ttf/DejaVuSans.ttf'),
  require.resolve('dejavu-fonts-ttf/ttf/DejaVuSans-Bold.ttf'),
];

function formatMoney(n) {
  return `$${Math.round(Number(n)).toLocaleString('en-US')}`;
}

export function renderOgPng(annualSavings) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630">
  <rect width="1200" height="630" fill="#064e3b"/>
  <g font-family="DejaVu Sans">
    <text x="80" y="140" font-size="40" fill="#a7f3d0">Meterline Optimizer</text>
    <text x="80" y="340" font-size="130" font-weight="bold" fill="#ffffff">${formatMoney(annualSavings)}</text>
    <text x="80" y="430" font-size="48" fill="#d1fae5">estimated LLM API savings per year</text>
    <text x="80" y="550" font-size="32" fill="#a7f3d0">Run your own report, free</text>
  </g>
</svg>`;

  return new Resvg(svg, {
    font: { fontFiles: FONT_FILES, loadSystemFonts: false, defaultFontFamily: 'DejaVu Sans' },
  })
    .render()
    .asPng();
}

ogImageRouter.get('/:id', async (req, res) => {
  try {
    const id = req.params.id.replace(/\.png$/, '');
    const report = await Report.findById(id);
    if (!report) return res.status(404).send('Report not found');

    const png = renderOgPng(report.results.annualSavings);
    res.setHeader('Content-Type', 'image/png');
    res.setHeader('Cache-Control', 'public, max-age=86400');
    return res.send(png);
  } catch (err) {
    console.error('OG image failed:', err.message);
    return res.status(404).send('Report not found');
  }
});