# CLAUDE.md
<!-- Software Factory rulebook. Keep 100-300 lines. Every time an agent makes a surprising mistake, add the rule that would have prevented it. -->

## Product
Sentinel: a local, single-user cybersecurity dashboard + incident manager for a fictional company, with simulated (seeded) events and a rule-based AI Security Analyst (optional local Ollama wording). Portfolio piece.

## Stack
Next.js 16.4 (App Router, server actions) + React 19.3 + TypeScript; Tailwind 4 + shadcn/ui base-nova; SQLite via better-sqlite3 ^12 (NEVER 13.x) + Drizzle; zod 4; Vitest (in-memory SQLite) + Playwright (port 3107). No auth, no paid services.

## Commands
dev: npm run dev
build: npm run build
typecheck: npm run typecheck
lint: npm run lint
test: npm test   (e2e: npm run test:e2e)
migrate: npm run db:migrate   (setup = migrate + seed, resets demo: npm run setup)

## Architecture rules
- Business logic lives in services. API routes stay thin.
- Backend dirs: src/server/**, scripts/**, drizzle/**   Frontend dirs: src/app/**, src/components/**, src/hooks/**, src/lib/**   Tests: tests/unit (backend), tests/e2e + tests/unit/format.test.ts (frontend)
- Security rules (score, severity, counters) live ONLY in src/server/domain/security.ts. Frontend never imports @/server/db.
- Home KPIs are computed from DB rows; fresh `npm run setup` must yield 87/100, 2, 7, 143, 12,482.
- Reuse existing helpers before writing new ones.
- Store timestamps in UTC; convert at the edge.

## Do not
- Do not create, read, or commit .env, *.key, *.pem, or secrets.json. Use .env.example with placeholder values.
- Do not add paid services, paid API keys, or anything that needs a credit card. Free, open-source only.
- Do not add a dependency that isn't in the approved spec.
- Do not log secrets, tokens, or raw payment/PII payloads.
- Do not commit directly to main. Do not push or merge: the human does that.
- Do not expose raw errors or stack traces to clients.

## Lessons learned (append-only)
- 2026-10-09: better-sqlite3 stays ^12 (prebuilt on Windows); 13.x needs a compiler. npm 11 needs allowScripts for native deps (approve with `npm install-scripts approve <pkg>`).
- 2026-10-09: `.env.example` must come after the secrets ignore block with `!.env.example` last.
- 2026-10-09: base-nova uses `render={<Link/>}`, never `asChild`.
- 2026-10-09: "use client" files export only components; shared constants live in plain modules.
- 2026-10-09: derived numbers (score, counters, bands) come only from src/server/domain/security.ts.
- 2026-10-09: write files with the Write tool, not shell heredocs (quotes broke a multi-file heredoc).
- 2026-10-09: docs may cite only paths that exist.
- 2026-10-09: Tailwind 4: never pair `outline-none` with `focus-visible:outline-*`; it suppresses the focus outline (why: button lost its focus ring, caught in design audit).
- 2026-10-09: UI code imports server code only via @/server/services/*, @/server/actions/* or @/server/domain/security.ts (why: page imported @/server/analyst directly).
- 2026-10-09: set titles for missing resources in the page's generateMetadata; `metadata` in a nested route not-found.tsx (e.g. incidents/[id]/) is ignored in this Next version; the root not-found.tsx honours it. Assert titles in e2e.
- 2026-10-09: README/doc commands must exist in package.json scripts.
- 2026-10-09: Local AI may only reword facts: re-append state sentences deterministically and reject output that adds or drops numbers/IPs/hostnames (why: model dropped "resolved" and invented status).
- 2026-10-09: e2e uses port 3107 (3100 collides with sibling apps). Never run a design-audit dev server and e2e at the same time: `next dev` holds a per-project lock.
<!-- - YYYY-MM-DD: <rule> (why: <what went wrong>) -->

## Deeper docs
- README.md (setup, scripts, architecture, security notes)
