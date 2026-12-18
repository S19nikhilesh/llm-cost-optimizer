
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