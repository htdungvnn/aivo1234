# Contributing to AIVO

Thanks for helping improve AIVO. This repository follows a spec-driven GitHub Flow. Contribution access and acceptance are subject to the repository owner's approval; this document does not grant a license to the code.

## Before you start

- Read `README.md`, `AGENTS.md`, and relevant `docs/` specifications.
- Check existing issues and pull requests to avoid duplicate work.
- For a new feature, define user flows, platform scope, data/API contracts, risks, exclusions, and acceptance criteria before implementation.
- Ask only about consequential product decisions. Do not silently add features.

## Workflow

1. Create a branch from up-to-date `main`: `feature/<short-name>`, `fix/<short-name>`, or `docs/<short-name>`.
2. Make focused changes; preserve unrelated work and existing architecture.
3. Add/update tests and documentation alongside behavior changes.
4. Run available project checks (verify scripts in `package.json`):

   ```bash
   pnpm install --frozen-lockfile
   pnpm lint
   pnpm check-types
   pnpm build
   pnpm --filter api exec vitest run
   ```

5. Open a PR against `main` using the PR template.
6. Resolve feedback and required CI/CodeQL checks. Merge only under repository rules; prefer squash merge.

## Engineering expectations

- Use strict TypeScript, validate untrusted input, and enforce authorization/ownership on the server.
- Keep shared contracts consistent across API, Web, and Mobile.
- Use reviewed D1 migrations; do not modify production data as part of a PR.
- Do not commit secrets, `.dev.vars`, tokens, credentials, health data, or private user images.
- Do not invent endpoints, sessions, API responses, or successful outcomes.
- Treat AI meal values as estimates requiring user review; keep manual workout separate from camera-based AI coaching.
- Maintain accessibility and appropriate failure/loading states.

## Security reports

Do **not** open public issues for exploitable vulnerabilities. Follow [SECURITY.md](SECURITY.md).

## Legal and privacy

Do not publish unverified legal placeholders, claim medical-grade accuracy, or expand sensitive-data processing without explicit review.
