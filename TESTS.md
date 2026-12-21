# Tests

29 automated tests in 18 files, all in `backend/tests/`, run with Vitest.

## How to run
    cd backend
    npm ci
    npm test

Run a single file: `npx vitest run tests/orchestrator.test.js`

Database tests use `mongodb-memory-server`, so no real database is needed. The first run downloads a MongoDB binary. LLM calls are mocked or never reached, so no API key is needed.

## Cost engine

| File | Tests | What it covers |
|---|---|---|
| `costEngine.test.js` | 1 | Current monthly cost |
| `downgradeLever.test.js` | 1 | Cheapest model in the allowed tiers |
| `cachingLever.test.js` | 1 | Savings on the repeated prefix |
| `batchLever.test.js` | 1 | Savings on batch-eligible traffic |
| `routingLever.test.js` | 1 | Routing easy requests to a small model |
| `committedLever.test.js` | 1 | 20% committed capacity discount |
| `orchestrator.test.js` | 1 | **Proves levers are not double-counted**: caching is priced on the downgraded model |

## LLM output validation and client

| File | Tests | What it covers |
|---|---|---|
| `intakeParser.test.js` | 3 | Valid JSON, malformed JSON, schema failure |
| `workloadSchema.test.js` | 3 | Valid line, unknown model, negative volume |
| `intakeEndpoint.test.js` | 2 | Mocked LLM success and failure |

## Abuse protection

| File | Tests | What it covers |
|---|---|---|
| `abuseProtection.test.js` | 1 | 429 after 10 requests per minute |
| `dailyCap.test.js` | 2 | Daily LLM call cap |
| `intakeRoute.test.js` | 3 | Missing text, long text, cap reached |

## API routes

| File | Tests | What it covers |
|---|---|---|
| `optimizeRoute.test.js` | 2 | Totals and empty input |
| `reportRoute.test.js` | 2 | Save and fetch a report, unknown ID |
| `leadRoute.test.js` | 2 | Invalid email, stored lead |
| `modelsRoute.test.js` | 1 | Model catalog |
| `ogImage.test.js` | 1 | Image contains the savings figure |

## Not covered yet
- Frontend components have no automated tests.
- Email sending and the report page meta tags are not tested.