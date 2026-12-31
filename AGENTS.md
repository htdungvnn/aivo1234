# AIVO Agent Instructions

This file governs AI coding agents working in the AIVO repository. Read this file first, then inspect the relevant code and feature documentation. Do not assume the repository matches this description without checking it.

## Product and boundaries

AIVO is an AI-powered fitness and nutrition companion with web and mobile clients.

- Nutrition: manual meal entry and photo-based AI estimates; users review and edit estimates before saving. Voice meal logging is out of scope.
- Workout: manual workout tracking is distinct from mobile camera-based AI coaching. Do not represent pose analysis as working until the actual mobile runtime exists.
- AI output is advisory, may be inaccurate, and must not be presented as medical diagnosis or guaranteed fitness/nutrition results.
- Do not invent backend endpoints, credentials, live sessions, data, integrations, or success states.

## Architecture (verify against repository)

- Monorepo: pnpm + Turborepo.
- API: Hono on Cloudflare Workers, TypeScript.
- Web: React + Vite, deployed as Cloudflare Worker static assets.
- Mobile: Expo + React Native.
- Shared TypeScript packages/contracts where available.
- Persistence: Cloudflare D1; authentication: Better Auth, with OTP flow and optional social providers.
- Cloudflare project configuration: `apps/api/cloudflare.config.ts`.
- CI/CD: `.github/workflows/deploy.yml` deploys from `main` per existing workflow.

Treat all paths and scripts as hypotheses until verified in the checkout. Reuse existing conventions and shared contracts rather than creating competing patterns.

## Feature workflow

When the user requests `build feature from docs/XXX.md` or describes a new feature:

1. **Inspect:** Read the requested document, related feature docs, repository structure, current implementation, shared contracts, tests, and relevant agent instructions. Use only relevant skills/MCP tools. Prefer local evidence before external research.
2. **Clarify:** Identify consequential open questions: user journey, Web vs Mobile scope, API/data model, authorization, privacy, errors, billing, migration, and acceptance criteria. Offer a recommended option for each. Ask only about genuinely unresolved product decisions; handle routine implementation choices autonomously.
3. **Document:** Update the feature spec with the chosen decisions, assumptions, explicit exclusions, acceptance criteria, and test plan **before** implementation. Never silently expand scope.
4. **Implement:** Make the smallest coherent end-to-end change. Follow existing layering and naming. Keep UI, API, validation, persistence, and shared types aligned.
5. **Verify:** Run the relevant typecheck, lint, unit/integration tests, and build. Test real flows and negative cases. Report exactly what passed, failed, or was blocked.
6. **Deliver:** Summarize changed files, behavior, migrations/configuration, remaining risks, and commands/results. Do not claim deployment or merge unless it happened.

Do not repeatedly inspect the same files or launch extra agents unless parallelism materially helps. Keep context and token usage focused.

## Engineering rules

- TypeScript: prefer strict types; avoid `any` and unsafe assertions without justification.
- Validate untrusted input at API boundaries (reuse existing schema tooling, e.g. Zod if present).
- Keep business rules server-side where they affect authorization, pricing, persistence, or integrity.
- Require authentication and ownership checks for user data; never trust client-supplied user IDs.
- Use parameterized D1 queries and migrations; never mutate production schema without a reviewed migration.
- Handle loading, empty, failure, retry, and offline states honestly; never fake success.
- Keep credentials and tokens server-side. Do not commit `.dev.vars`, `.env` secrets, or log sensitive health data.
- `EXPO_PUBLIC_*` is public client configuration, never a place for secrets.
- Minimize collection and retention of food images, health measurements, camera data, and AI provider payloads. Verify actual processing before privacy claims.
- Preserve accessibility, mobile usability, and consistent design patterns.
- Do not modify unrelated files, replace architecture, or introduce dependencies without a clear need.

## Authentication and legal acceptance

- Registration acceptance belongs in **Sign Up**, not every Login.
- Terms checkbox starts unchecked; record the accepted Terms version, Privacy Policy version acknowledged, server timestamp, user ID, and source after successful registration/OTP verification.
- Persist evidence in D1; make the write idempotent and ensure failed persistence is not reported as success.
- If current Terms require re-acceptance, use a dedicated flow.
- Do not equate Terms acceptance with blanket consent for sensitive personal data processing.
- Legal pages with unresolved operator, jurisdiction, publication date, or contact details must retain placeholders and a visible `Draft - Not for Publication` notice. Do not invent legal identities or addresses.
- Support: until a real mailbox/backend is verified, do not display a functioning send action or fake ticket confirmation. Prefer a configurable contact CTA; disable it when no verified destination exists.

## GitHub Flow

- Create a focused feature branch from an appropriate up-to-date base.
- Protect unrelated uncommitted work; inspect `git status` before edits.
- Make scoped commits, run checks, open a PR, and respect CI and branch protection.
- Fix failing checks rather than bypassing protections. Merge only when authorized and all required conditions are met.
- Never force-push, delete work, rotate secrets, run production migrations, or deploy without appropriate authorization.

## Verification commands (confirm scripts exist)

```bash
pnpm install
pnpm lint
pnpm check-types
pnpm build
pnpm --filter api exec vitest run
```

For API-specific checks, inspect `apps/api/package.json` for `typecheck`/`test` scripts. For mobile, inspect `apps/mobile/package.json` and run its relevant checks. Do not claim these commands passed unless executed.

## Deployment references (not permission to deploy)

- Web: `https://aivo.website`
- API: `https://api.aivo.website`
- API docs: `https://api.aivo.website/docs`
- D1 database: `aivo-db`
- Existing migration names in the supplied setup guide: `0001_better_auth.sql`, `0002_terms_acceptance.sql`.
- Web auth routing may require `/api/*` proxy/rewrite to API Worker; inspect the current configuration rather than assuming it works.

## Definition of done

A feature is done only when its agreed acceptance criteria are implemented, no fake behavior remains, required migrations/configuration are documented, and relevant checks have passed or any blockers are explicitly reported.
