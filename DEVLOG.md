
## Day 1 — 2026-12-17

**Hours worked:** 1.5
**Shipped today:** Project scaffold (backend + frontend folders, git init), Vitest setup, first RED-GREEN TDD cycle on cost engine (calculateCurrentCost).
**Learned:** PowerShell doesn't support `rm -f`; confirmed `"type": "module"` is required for ESM imports in Node. Learned how TDD's RED-GREEN cycle feels in a fresh repo.
**Stuck on:** Nothing blocking. Was unsure about folder structure — settled on separate backend/ and frontend/ inside one repo.
**Tomorrow:** Complete cost engine levers (caching, batch, downgrade, routing, committed capacity) with tests, then orchestrator with no-double-counting test.

---------------------------------------------------------------------------------------------------------------------------

## Day 2 — 2026-12-18

**Hours worked:** 10
**Shipped today:** Cost engine complete — 5 levers (caching, batch, downgrade, routing, committed capacity) + orchestrator proving levers don't double-count. Pricing catalog for 6 providers (17 models) with PRICING_SOURCES.md. Workload schema validator, LLM intake response parser, Groq intake client with mocked tests.
**Learned:** Lever overlap handling — each lever's savings must be computed as a fraction of base cost, then scaled to current running cost. Learned how to inject a client into a function so tests can use a mock while production uses the real Groq SDK. Verified every price against official pages; found Mistral Standard vs Batch tabs and Groq Preview vs Production model distinctions.
**Stuck on:** DeepSeek pricing page only lists 2 active models — no mid-tier, so catalog is 17 models not 18. DeepSeek has no batch API discount — documented as batchMultiplier 1.0.
**Tomorrow:** Express server + POST /api/intake route with real Groq client, rate limiting, $5/day LLM cap. Then frontend: Vite + React + Tailwind setup and workload form with localStorage persistence.

---------------------------------------------------------------------------------------------------------------------------

## Day 3 — 2026-12-19
**Hours worked:** 9
**Shipped today:** Backend: Express route split into routes/middleware, POST /api/lead with MongoDB storage, per-IP rate limiter, daily LLM call cap (500 calls/day), server entrypoint + DB config + health route, GET /api/models catalog endpoint, CORS fix, real Groq intake smoke test passed (2 lines extracted from plain English). 
Frontend: Vite + React + Tailwind + react-router scaffold, api client and localStorage helpers, multi-line workload form with provider-model dropdowns and slider shares, plain-English intake box wired to Groq, empty-state fix, intake prompt clarified to separate provider from model name.
**Learned:** CORS bites immediately — backend needs `app.use(cors())` before any frontend call works. Real LLM output drifts from schema in subtle ways: Groq returned `"openai/gpt-6.3-astra"` as model name when schema expected just `"gpt-6.3-astra"` — fixed by making the prompt show provider and model as separate fields. localStorage persistence is browser-side, not server-side, so restarts don't clear it.
**Stuck on:** Nothing blocking. Rate limiter and daily cap are in-memory Maps — fine for MVP, documented as Redis-backed in production plan. User "inferred" field marking from the brief is still pending.
**Tomorrow:** POST /api/optimize endpoint (cost engine over submitted lines), results page with headline numbers + per-line breakdown + lever chart, shareable report URL + OG image, lead form UI + Resend email, deploy + CI, remaining docs.

----------------------------------------------------------------------------------------------------------------------------

## Day 4 — 2026-12-20
**Hours worked:** 8
**Shipped today:** POST /api/optimize endpoint (cost engine over submitted lines with per-line breakdown, top-3 model comparison, totals). Results page with headline numbers, per-line breakdown, top models, lever contribution chart, Meterline CTA for high savings and honest message for low savings. Shareable report URL — POST /api/report, GET /api/report/:id, public report view page with full breakdown. Lead capture form on results page with conditional CTA. Dynamic OG image (SVG, converted to PNG via @resvg/resvg-js) and report-page HTML with og:title, og:description, og:image, og:image:width/height/type, twitter:card tags. Vercel rewrite /report/:id → backend /report-page/:id; /report-view/:id for React app to avoid redirect loop. Deployed backend on Render, frontend on Vercel, MongoDB Atlas production DB. GitHub Actions CI workflow — backend tests + frontend lint/build, green on push. Fixed provider-model dropdown bug (two setState calls on stale closure → single object update). Real Groq call verified end to end on production.
**Learned:** Vercel rewrites + SPA + dynamic OG tags don't mix trivially — redirect loop happens when a rewritten path redirects to itself. Fixed by redirecting to a separate `/report-view/` path not in the rewrite list. WhatsApp and Telegram reject SVG for OG images — need PNG/JPEG with og:image:width/height. `res.body.toString()` not `res.text` for supertest binary responses. Render free tier doesn't auto-deploy on every push by default — manual deploy needed.
**Stuck on:** Browser address bar shows `/report-view/:id` after redirect — copy-pasting it breaks WhatsApp preview. Fix planned: history.replaceState + Copy link button on public report page.
**Tomorrow:** UI polish (history.replaceState, copy link button, tradeOff per top model, "before levers" note, AI inferred field marking), Resend transactional email, Lighthouse fixes, all remaining docs (README, ARCHITECTURE, RETRO, TESTS, MODEL_TIERS, PROMPTS, GTM, UNIT_ECONOMICS, CUSTOMER_CONVERSATIONS, LANDING_COPY, METRICS), demo video + screenshots, final submission.

--------------------------------------------------------------------------------------------------------------------------

## Day 5 — 2026-12-21
**Hours worked:** 12
**Shipped today:** Final UI polish — emerald brand theme, responsive layout, accessibility fixes (form labels, ids, contrast), lazy-loaded routes, Google Fonts preload. Deployed Lighthouse: Performance 87, Accessibility 97, Best Practices 100, SEO 100. Wrote remaining docs — README, ARCHITECTURE, RETRO, TESTS, MODEL_TIERS, PROMPTS, GTM, UNIT_ECONOMICS, LANDING_COPY, METRICS. Captured screenshots. Verified OG preview on WhatsApp with dynamic SVG image. Two customer conversations completed.
**Learned:** Deployed Lighthouse differs from localhost (dev build includes React dev files, Vite client, HMR). Accessibility fixes (htmlFor/id pairing) gave the biggest jump — 72 → 97. WhatsApp renders SVG OG images correctly; Render cold start can delay image fetch — warming the backend helps. Pricing verification date matters more than expected — both conversations flagged it.
**Stuck on:** Only completed 2 of the required 3 customer conversations; did not have time to reach a third LLM API spender.
**Tomorrow:** Submit via Google Form.