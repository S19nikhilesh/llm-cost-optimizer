# Meterline Optimizer

A free web app for engineering leads and founders who picked one LLM at launch and never revisited it. It estimates current API spend and shows what a cheaper model, prompt caching, batch pricing, routing and committed capacity could save. No login needed.

**Live:** https://llm-cost-optimizer-pearl.vercel.app/
**Demo video:** [Watch the walkthrough](https://youtu.be/sUoEehS9QM8)

## Screenshots

![Workload input form](docs/screenshots/workload-form.png)
![Results page with headline savings](docs/screenshots/results.png)
![Shareable public report](docs/screenshots/public-report.png)
![WhatsApp link preview](docs/screenshots/whatsapp-preview.png)

## How it works

1. Describe your workload in plain English, or fill the form. An LLM only extracts fields, which you review.
2. Deterministic code applies the levers in order: downgrade, caching, batch, routing, committed capacity.
3. Share the report by public URL, with a preview image showing annual savings.

## Quick start

Requires Node 22.

```bash
# backend: http://localhost:4000
cd backend
npm ci
cp .env.example .env   # then fill in the variables below
npm run dev

# frontend: http://localhost:5173 (new terminal)
cd frontend
npm ci
echo "VITE_API_BASE_URL=http://localhost:4000" > .env
npm run dev
```

## Environment variables

| Variable | App | Purpose |
|---|---|---|
| `GROQ_API_KEY` | backend | Key for plain-English intake |
| `GROQ_BASE_URL` | backend | `https://api.groq.com/openai/v1` |
| `MONGODB_URI` | backend | Database connection string |
| `RESEND_API_KEY` | backend | Transactional email |
| `FRONTEND_URL` | backend | Used in preview redirect |
| `API_URL` | backend | Used in preview image URL |
| `PORT` | backend | Optional, default 4000 |
| `VITE_API_BASE_URL` | frontend | Backend base URL |

## Deploy

- **Backend (Render):** root `backend`, build `npm ci`, start `npm start`
- **Frontend (Vercel):** root `frontend`, build `npm run build`, output `dist`
- Put your backend URL in `frontend/vercel.json`.

## Tests

```bash
cd backend && npm test                          # 29 tests in 18 files
cd frontend && npm run lint && npm run build
```

See [TESTS.md](TESTS.md).

## Decisions

1. **LLM for intake only.** Cost math is plain code, so it is testable and explainable. The catch: intake guesses need user review.
2. **Fixed lever order, each on the remaining cost.** This avoids double counting, but the order affects how much credit each lever gets.
3. **PNG preview image, not SVG.** Major chat and social apps do not reliably show SVG previews. The cost is two extra dependencies (renderer and bundled font).
4. **In-memory rate limit and daily call cap (500).** No extra service for a single instance. Counters reset on restart, so Redis is needed to scale.
5. **JavaScript, not TypeScript.** I moved faster in a language I know within the time limit, and validate data at runtime. I give up compile-time type checks.

## Known limitations

- Model tiers are the same for every task type.
- Routing assumes 30% of requests are easy, and applies even to "must stay frontier".
- Caching ignores cache-write costs.

## Documentation

[Architecture](ARCHITECTURE.md) · [Build log](BUILD_LOG.md) · [Retro](RETRO.md) · [Tests](TESTS.md) · [Pricing sources](PRICING_SOURCES.md) · [Model tiers](MODEL_TIERS.md) · [Prompts](PROMPTS.md) · [GTM](GTM.md) · [Unit economics](UNIT_ECONOMICS.md) · [Customer conversations](CUSTOMER_CONVERSATIONS.md) · [Landing copy](LANDING_COPY.md) · [Metrics](METRICS.md)