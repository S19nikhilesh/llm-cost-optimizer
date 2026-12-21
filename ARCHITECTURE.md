# Architecture

## System diagram

```mermaid
flowchart LR
  U[Visitor] --> FE[React + Vite SPA on Vercel]
  FE -->|POST /api/intake| API[Express API on Render]
  API -->|rate limit, daily cap| LLM[Groq: gpt-oss-20b]
  LLM --> V[Parser and schema validator]
  V --> FE
  FE -->|POST /api/optimize| CE[Deterministic cost engine]
  CE --> P[(pricing.js)]
  FE -->|POST /api/report, /api/lead| DB[(MongoDB Atlas)]
  API -->|report link| R[Resend]
  S[Shared link /report/:id] -->|Vercel rewrite| RP[Server-rendered meta tags + OG image]
  RP --> DB
```

## Data flow: plain English to report
1. The user describes the workload (max 2000 characters).
2. The API checks the per-IP rate limit, input length and daily call cap.
3. The LLM returns JSON. `intakeParser` and `workloadSchema` validate every field, including that the model exists in our catalog.
4. The form is filled for review. Inferred fields carry an "AI" badge, which clears when edited.
5. If the call or validation fails, the user sees a message and uses the manual form.
6. `/api/optimize` validates again and runs the cost engine. No LLM is involved in any number.
7. The report is saved without email or company and gets a public URL.

## Cost engine: lever order
Downgrade → caching → batch → routing → committed capacity (20%).
Each lever applies to the cost left by the previous one, so savings are never counted twice. Downgrade goes first because caching and batch savings depend on the price of the model actually used. Routing assumes 30% of requests are easy. This is an assumption, not a measurement.

## Stack choices
- **React + Vite:** a small interactive app that needs no server rendering, except for share previews, which Express handles.
- **Express:** a thin API that keeps keys on the server and is easy to test with Supertest.
- **MongoDB Atlas:** reports are nested JSON read by ID, which suits a document store.
- **Groq (gpt-oss-20b):** low price and fast, enough for structured extraction.
- **JavaScript, not TypeScript:** chosen for speed in a 6-day window. Runtime validation covers LLM and API input. TypeScript is the first thing I would add.

## Bounding LLM cost and latency
- One LLM call per intake, none for calculation.
- 2000-character input limit, 4000-token output limit, 10 requests per minute per IP.
- 500 calls per day. At about 2,000 input and 4,000 output tokens per call, the worst case is under $1 per day.
- When the cap is hit, the API returns 429 and the manual form keeps working.

## Known limitations
- Rate limit and daily cap are in memory, so they reset on restart.
- The engine does not yet use task type when choosing a model.
- Routing also applies to "must stay frontier" lines.

## Scaling to 10,000 reports a day
- Move rate limits and the spend cap to Redis, and track actual token spend.
- Cache OG images in object storage or a CDN.
- Run multiple stateless API instances on a plan without cold starts.
- Add a TTL or archive policy for old reports and index leads by email.
- Queue emails with retries.
- Raise the LLM cap deliberately, with alerts at 50% and 80% of budget.