# AIVO

**Your AI-powered fitness and nutrition companion.**

AIVO helps people log meals, track workouts, and review AI-assisted fitness and nutrition insights across Web and Mobile. AI estimates are informational and are not medical advice.

> **Project documentation:** This README reflects the supplied AIVO architecture and setup guide. Verify commands, environment variables, and feature availability against the current repository before using them in production.

## Product scope

| Area | Intended experience | Important boundary |
|---|---|---|
| Nutrition | Manual meal logging; photo-based AI meal analysis; editable calorie and macro estimates | Estimates must be reviewed before saving; no voice logging |
| Manual workout | Record and track workout activity | Separate from camera coaching |
| AI Workout Coach | Mobile camera-based movement/pose analysis and guidance | Do not claim functional until real runtime is implemented and tested |
| Authentication | Better Auth, OTP-based sign-in; optional Google/Facebook OAuth | Provider configuration and actual flows must be verified |
| Account and legal | Privacy Policy, Terms, FAQ, Support, consent records | Legal copy remains draft until verified and reviewed |

## Tech stack

- **Monorepo:** pnpm, Turborepo
- **API:** TypeScript, Hono, Cloudflare Workers
- **Web:** React, Vite, Cloudflare Worker static assets
- **Mobile:** Expo, React Native
- **Database:** Cloudflare D1
- **Auth:** Better Auth
- **Shared code:** TypeScript packages/contracts where present
- **CI/CD:** GitHub Actions

## Repository layout

```text
apps/
  api/                 # Hono API Worker, auth, D1 migrations
  web/                 # React/Vite web app
  mobile/              # Expo mobile app
packages/              # Shared packages (inspect actual structure)
docs/                  # Feature specs and product documentation
.github/workflows/     # CI/CD workflows
AGENTS.md              # Coding-agent workflow and rules
README.md              # Project overview and setup
```

Some directories are conceptual until confirmed in the repository. Do not create empty directories merely to match this diagram.

## Requirements

According to the supplied Cloudflare setup guide:

- Node.js **24+**
- pnpm **11.25.0**
- Access to the AIVO Cloudflare account for deployments
- Cloudflare CLI (`cf`) available through the API workspace

## Getting started

From the monorepo root:

```bash
pnpm install
cp apps/api/.env.local.example apps/api/.env.local
cp apps/web/.env.local.example apps/web/.env.local
cp apps/mobile/.env.example apps/mobile/.env
```

`pnpm dev` starts API, Web and Mobile together. It automatically creates missing local env files from `*.example`, generates a local `BETTER_AUTH_SECRET`, applies local D1 migrations on the first API setup, and stops any process listening on the configured API/Web ports before starting. Use `pnpm dev:local-env` to run only the local env + migration setup.

Local defaults (change them in the `.env.local` / `.env` files if needed):

| App | Env file | Variables | Default |
|---|---|---|---|
| API | `apps/api/.env.local` | `AIVO_API_PORT`, `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`, `ALLOWED_ORIGINS`, `EMAIL_FROM` | `8787` |
| Web | `apps/web/.env.local` | `AIVO_WEB_PORT`, `VITE_API_PROXY_TARGET` | `5173`, `http://localhost:8787` |
| Mobile | `apps/mobile/.env` | `EXPO_PUBLIC_API_URL` | production default (`https://api.aivo.website`) |

The Cloudflare Vite plugin loads `apps/api/.env.local` directly; `apps/web/vite.config.ts` proxies `/api` to `VITE_API_PROXY_TARGET`. Keep both API/Web ports and the proxy target consistent.

**Production web auth target:** the `web` Worker serves static assets only, so `https://aivo.website/api/*` returns 405 for non-GET requests. CD sets `VITE_API_URL=https://api.aivo.website` when building the web app so auth requests go directly to the `api` Worker (CORS allows `https://aivo.website`). Leave `VITE_API_URL` unset in `apps/web/.env.local` for local development to keep the `/api` proxy.

**Mobile auth target:** by default (`apps/mobile/.env` without `EXPO_PUBLIC_API_URL`) the mobile app calls `https://api.aivo.website`. To point mobile at local API during development, set `EXPO_PUBLIC_API_URL` in `apps/mobile/.env` and restart Expo:

```dotenv
# Simulator on the same machine
EXPO_PUBLIC_API_URL=http://localhost:8787
# Physical device: use your machine's LAN IP instead of localhost
# EXPO_PUBLIC_API_URL=http://192.168.x.x:8787
```

`EXPO_PUBLIC_*` values are visible in the compiled app and must never contain secrets. Local env files (`*.env.local`, `apps/mobile/.env`) are gitignored; never commit generated secrets.

## Environments and services

| Service | Production endpoint/resource |
|---|---|
| Web | https://aivo.website |
| API | https://api.aivo.website |
| API docs | https://api.aivo.website/docs |
| OpenAPI | https://api.aivo.website/openapi.json |
| D1 | `aivo-db` |

### API Worker configuration

| Variable | Purpose | Handling |
|---|---|---|
| `BETTER_AUTH_SECRET` | Session/auth secret | Secret; retain across redeploys |
| `BETTER_AUTH_URL` | Better Auth base URL | `https://api.aivo.website` in production |
| `ALLOWED_ORIGINS` | CORS/trusted origins | Text configuration; exact origin list |
| `AUTH_FROM_EMAIL` | Verified sender for OTP | Must be configured and authorized by email provider |
| `EMAIL_FROM` | Optional sender override | Guide documents default `noreply@aivo.website`; verify domain ownership and sender status |
| `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` | Optional Google OAuth | Secret for client secret |
| `FACEBOOK_CLIENT_ID` / `FACEBOOK_CLIENT_SECRET` | Optional Facebook OAuth | Secret for client secret |
| `WEB_APP_URL` / `MOBILE_APP_SCHEME` | Optional auth redirect destinations | Verify actual use before setting |

The supplied guide documents the production allowed origins as:

```text
https://aivo.website,https://api.aivo.website,exp://localhost:8081
```

**Note:** `noreply@aivo.website` is the configured allowed sender on the `aivo.website` sending domain; verify sender status before production use.

### Where to configure values

- **Local API:** `apps/api/.dev.vars` (ignored by Git).
- **Cloudflare production:** API Worker secrets and environment variables; D1 is a binding configured in `apps/api/cloudflare.config.ts`.
- **GitHub Actions:** repository **Settings > Secrets and variables > Actions**. The guide lists `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`, `D1_DATABASE_ID`, Better Auth values, and optional OAuth credentials. Check `.github/workflows/deploy.yml` for actual synchronization behavior.
- **Expo:** local `apps/mobile/.env`; for EAS builds use the project's Expo environment variables.

Never copy a production secret into a client app or a committed configuration file.

## Database and migrations

The supplied setup guide identifies one D1 database, `aivo-db`, with migrations:

```text
0001_better_auth.sql
0002_terms_acceptance.sql
```

Before applying any migration, inspect the migration contents, target environment, and current state. Do not assume a migration has already run merely because its file exists.

## Quality checks

Run only commands supported by the current repository:

```bash
pnpm lint
pnpm check-types
pnpm build
pnpm --filter api exec vitest run
```

Also test relevant authentication, database, nutrition, and workout flows, including failure paths. Never mark a feature complete based on mocked success alone.

## Development workflow

AIVO follows a **feature-first, spec-driven GitHub Flow**:

1. Describe the feature or request `build feature from docs/XXX.md`.
2. The coding agent inspects existing code and docs, then asks only material unanswered questions with recommended choices.
3. Record decisions and acceptance criteria in the feature document.
4. Implement in a dedicated feature branch, preserving unrelated work.
5. Run typechecks, tests, lint, and builds relevant to the change.
6. Open a PR, satisfy required CI checks and review, then merge according to repository rules.

See [AGENTS.md](./AGENTS.md) for agent-specific instructions.

## Legal, privacy, and safety

- AI-generated fitness and nutrition outputs may be inaccurate.
- Users should review meal estimates before saving.
- Camera-based coaching cannot guarantee safe exercise form.
- Do not present AIVO as a medical diagnosis or treatment service.
- Terms acceptance should be collected during **Sign Up**, not every Login, and persisted server-side with version and timestamp.
- Until legal entity, jurisdiction, contact information, data flows, and publication dates are verified, legal pages must remain clearly marked **Draft - Not for Publication**.
- Do not activate a Support form or claim a support ticket was submitted without an actual verified delivery channel.

## Known verification points

- The supplied setup guide warns that Web auth requests to same-origin `/api/auth/*` may need a `/api/*` route/rewrite to the API Worker. Confirm current deployment routing.
- Confirm whether `AUTH_FROM_EMAIL` is supplied by CI/CD; the guide marks it required but its sample GitHub secret/variable list does not include it.
- Verify OAuth credentials, email sending, and data-processing providers before enabling related features.
- Confirm actual feature status against code and tests; this README is not a release-status report.

## Contributing

Keep PRs focused, document scope changes, preserve existing architecture, and never bypass failing checks or branch protection. Avoid adding speculative features or unverified configuration.

## License

[Add the project's actual license and copyright owner before public release.]
