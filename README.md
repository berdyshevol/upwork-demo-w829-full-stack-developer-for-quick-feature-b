# RentBoard — Property & Rent Tracking Dashboard (Demo)

## Live demo

https://upwork-demo-w829-full-stack-develop.vercel.app


A role-aware tenant/unit dashboard for property managers: portfolio summary cards, a filterable
units table, a tenant detail panel with lease terms and payment history, an Admin-only CSV export,
and an AI-drafted rent reminder flow with a bring-your-own-key (BYOK) setup.

## What this demonstrates

- **Role-based data & UI gating** — Admin / Property Manager / Tenant role switcher that changes
  which units are visible and which actions are available (export, reminders), simulated client-side
  (no real auth backend for this scoped demo).
- **Real filtering & search** — instant, client-side search + rent-status filtering over the units
  table, backed by a shared filter module reused by both the UI and the CSV export route so the two
  never disagree on row counts.
- **Server-side route handling** — `/api/export` streams a CSV attachment computed from the same
  role/filter state as the table; `/api/reminder` drafts a reminder email server-side.
- **BYOK AI integration** — the reminder-drafting feature runs through the Vercel AI SDK
  (`@ai-sdk/anthropic` / `@ai-sdk/openai` / `@ai-sdk/google`) using a visitor-supplied API key from
  Settings (stored only in the visitor's own `localStorage`, never logged or billed server-side).
  Without a key, the feature still works end-to-end using a seeded fallback draft.
- **Dashboard UX quality** — shadcn/ui-style components (cards, badges, dialog-based detail panel
  and modals, select) over Tailwind CSS, with a data model and seed dataset shaped like a real
  multi-property portfolio.

## Tech stack

Next.js (App Router) + TypeScript (strict) + Tailwind CSS, Radix UI primitives, Vercel AI SDK,
Playwright for behavioral tests.

## Running locally

```bash
pnpm install
pnpm dev
```

Open http://localhost:3000. No environment variables or API keys are required — every feature works
out of the box with seeded data and a fallback reminder draft. To try live AI drafting, open
**Settings** in the header, pick a provider, and paste your own API key.

## Testing

```bash
pnpm exec playwright install --with-deps chromium   # once
pnpm test
```

Playwright drives the real UI against every PRD acceptance criterion, plus the BYOK gate (no key →
fallback draft with a visible sample-draft notice) and BYOK happy path (key configured → AI-style
draft, no notice).

## Notes on scope

This is a scoped slice, not a production system: role switching simulates RBAC (no JWT/OAuth), there
is no database (seeded in-memory data in `lib/seed.ts`), and all interactive state (role, filters,
selected unit, drafted reminders, "sent" flags) resets on reload.
