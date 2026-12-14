# Sentinel

Sentinel is a simulated security operations (SOC) dashboard and incident manager for a fictional company, Northwind Dynamics. All data is seeded demo data. It is single-user, has no authentication, and uses no paid services or API keys.

![Dashboard, dark theme](docs/screenshots/final-home-dark-1440.png)

## Live demo

https://ldi-sentinel.onrender.com

It runs on a free Render instance, so the first load can take up to a minute while it wakes. The hosted demo is public on purpose: the data is simulated and resets each time the instance wakes. There is no login, so other visitors may change the same data you are looking at.

## Requirements

- Node.js 24 (developed on 24.x) with npm 11.
- npm 11 blocks install scripts by default. `package.json` already has an `allowScripts` block approving the native/build packages (better-sqlite3, esbuild, sharp, unrs-resolver). If you add a native dependency, approve it with `npm install-scripts approve <pkg>`.
- `better-sqlite3` is pinned to `^12`. Do not upgrade to 13.x: it has no Windows prebuilt binary and needs a compiler.

## First run

```
npm install && npm run setup && npm run dev
```

Open http://127.0.0.1:3000 (dev binds to 127.0.0.1 only).

`npm run setup` runs the migrations and seeds the demo. It also resets the demo data, so a fresh setup always shows: security score 87/100, 2 critical, 7 open incidents, 143 devices, 12,482 events.

## Optional: Local AI wording

The AI Security Analyst is rule-based by default. To let a local [Ollama](https://ollama.com) model reword the "what happened" sentence:

1. Copy `.env.example` to `.env.local` yourself.
2. Set `OLLAMA_MODEL`, for example `OLLAMA_MODEL=gemma3:12b`.

If Ollama is missing, slow, or returns something that drops a fact (IP, hostname, number), Sentinel falls back to the rule-based text. Local AI only rewords "what happened"; the why-it-matters text and the recommended steps always come from the rules. Set `ASSISTANT_LLM=off` to disable it entirely.

## Tests

- `npm test` runs the unit tests (Vitest, in-memory SQLite).
- End-to-end tests: `npx playwright install chromium` once, then `npm run test:e2e`. They start their own server on port 3107 with their own database (`data/e2e.db`). Stop `npm run dev` first.

## Scripts

| Script | What it does |
|---|---|
| `npm run dev` | Dev server on 127.0.0.1:3000 |
| `npm run build` | Production build |
| `npm start` | Serve the production build on 127.0.0.1 |
| `npm run typecheck` | Generate Next types, then `tsc --noEmit` |
| `npm run lint` | ESLint |
| `npm test` | Unit tests |
| `npm run test:watch` | Unit tests in watch mode |
| `npm run test:e2e` | Playwright end-to-end tests |
| `npm run db:generate` | Generate a Drizzle migration from the schema |
| `npm run db:migrate` | Apply migrations |
| `npm run seed` | Seed (and reset) the demo data |
| `npm run setup` | `db:migrate` + `seed` |

## Architecture

- `src/server/domain/security.ts` is the single source of the security rules: score, severity, and counters. Nothing else computes them.
- `src/server/services/` holds the business logic (dashboard, incidents, analyst). Server actions in `src/server/actions/` stay thin.
- `src/server/analyst/` is the analyst engine: `explain.ts` builds the deterministic explanation; `ollama.ts` is the optional, guarded reword step.
- `src/server/db/` is Drizzle over SQLite (better-sqlite3); `scripts/` has migrate and seed.
- `src/app/` and `src/components/` are the Next.js UI. The UI never imports the database.
- Timestamps are stored in UTC and converted at the edge.

## Security notes

Sentinel is meant to run locally for one person. There is no login, so do not expose it to a network. The dev and start scripts bind to 127.0.0.1.

- No secrets are committed; configuration comes from environment variables (see `.env.example`).
- The Ollama URL comes from the environment only, never from user input. Requests are limited to http(s), no redirects, with a timeout, a response size cap, and a concurrency cap. Model output is shown as plain text and rejected if it adds numbers or links.
- Accepted risks: no authentication or CSRF beyond Next.js defaults (single user, local only); the data is simulated, so nothing real is protected; Ollama prompt content includes untrusted device and event text, which is mitigated by the output checks above, not eliminated.

## Screenshots

| | |
|---|---|
| ![Home, light](docs/screenshots/final-home-light-1440.png) | ![Incident detail, dark](docs/screenshots/final-detail-dark-1440.png) |

Mobile (360px):

![Home, dark, 360px](docs/screenshots/final-home-dark-360.png)

## License

All rights reserved, view only. See [LICENSE](LICENSE).
