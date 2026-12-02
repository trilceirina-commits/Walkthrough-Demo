# Walkthrough Demo

## Overview

A demo of a classroom walkthrough tool for school and district leaders. Observers record evidence against a district's instructional framework and focus domains, optionally through a district priority lens (for example PLC or MTSS), and can get AI-drafted observer reflections, coaching conversation guides, follow-up notes, and group session syntheses. It also prints paper packets and can pull notes back in from a photo or PDF of a completed packet.

Access is by access code. Each code opens its own private workspace, expires on a set date, and has a limit on AI drafts. Codes are created on the admin page at `/admin`.

The framework, domains, indicators, lenses, and school list in this demo are placeholder content. They are kept apart from the app code so a district's own framework can be loaded in without changing the engine.

pnpm workspace monorepo using TypeScript, React + Vite frontend, Express API backend.

## Stack

- Monorepo: pnpm workspaces, Node 24
- Frontend: React + Vite (`artifacts/walkthrough-app`), Tailwind CSS, Wouter routing, TanStack Query
- API: Express 5 (`artifacts/api-server`), routes under `/api`
- Database: PostgreSQL + Drizzle ORM (`lib/db`)
- Walkthrough content and lenses: `lib/walkthrough-lenses` and `artifacts/walkthrough-app/src/data`
- AI: any OpenAI-compatible chat completions provider (see AI settings below)

## Where the content lives

- `lib/walkthrough-lenses/src/*-indicators.ts`: framework look-fors for Environment, Planning, Instruction, Assessment
- `lib/walkthrough-lenses/src/index.ts`: framework areas, district priority lenses (`PRIORITY_LENSES`), analytic frameworks
- `artifacts/walkthrough-app/src/data/walkthrough-content.ts`: focus domains, indicators, watch-fors, prompts, examples
- `artifacts/walkthrough-app/src/lib/schools.ts`: school list
- `artifacts/walkthrough-app/src/lib/product.ts`: product name

## Secrets and settings

- `DATABASE_URL`: Postgres connection (provided by Replit's database)
- `SESSION_SECRET`: long random string used to sign access cookies (required in production)
- `ADMIN_PASSWORD`: password for the `/admin` access code page
- AI, either Replit's OpenAI integration (`AI_INTEGRATIONS_OPENAI_BASE_URL`, `AI_INTEGRATIONS_OPENAI_API_KEY`) or a district's own provider:
  - `AI_BASE_URL`: the provider's OpenAI-compatible base URL
  - `AI_API_KEY`: the provider key
  - `AI_MODEL`: model name (defaults to `gpt-5.4`)

## Key commands

- Install the workspace dependencies: `pnpm install --frozen-lockfile`
- In Replit, run both managed workflows: `artifacts/walkthrough-app: web` and `artifacts/api-server: API Server`. They supply the frontend port and base path automatically.
- Startup checks: the frontend shows the access-code screen, and `/api/healthz` returns `{"status":"ok"}`. These do not verify database access or AI features.

- `pnpm run typecheck`: full typecheck across all packages
- `pnpm --filter @workspace/api-server test`: API and helper tests
- `pnpm --filter @workspace/db run push`: create or update database tables
- `pnpm --filter @workspace/api-server run dev`: run the API locally

## Privacy notes

- No student names or student information should be entered; the access screen says so.
- Teachers are recorded by initials or pseudonym only.
- AI prompts and responses are never logged.
- The packet upload endpoint builds its AI instructions on the server, so it can't be used as a general AI proxy.
