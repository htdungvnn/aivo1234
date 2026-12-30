# AIVO Agent Instructions

## 1. Project Overview

AIVO is an AI-powered fitness and nutrition platform.

Core features:

- AI Meal Analysis
- Meal Planning
- AI Fitness Coach
- Camera-based Exercise Analysis
- Daily Planning
- Health Tracking
- Personalized Recommendations

Platforms:

- Mobile: Expo + React Native
- Web: React
- API: Hono + Cloudflare Workers

Architecture:

- Turborepo monorepo
- pnpm workspace
- TypeScript
- Shared backend
- Shared contracts
- Cloudflare D1
- Cloudflare R2
- Better Auth

## 2. Core Principles

1. Preserve existing functionality.
2. Follow established project conventions.
3. Prefer simple, maintainable solutions.
4. Avoid unnecessary abstractions.
5. Keep Web and Mobile behavior consistent.
6. Reuse shared contracts and business logic.
7. Never bypass tests or branch protections.
8. Never silently change approved product requirements.
9. Do not introduce unrelated changes.
10. Verify implementation before reporting completion.

## 3. Agent Autonomy

Agents should operate autonomously whenever possible.

Automatically:

- Inspect relevant code.
- Read feature specifications.
- Select appropriate skills.
- Identify dependencies.
- Choose recommended technical solutions.
- Implement scoped changes.
- Add tests.
- Fix implementation errors.
- Run relevant checks.
- Update documentation.

Ask the user only when:

- Product requirements are genuinely ambiguous.
- Multiple choices have significant product consequences.
- A destructive operation requires authorization.
- A security-sensitive decision lacks an established policy.
- An approved design must be changed.

Do not repeatedly ask for confirmation about routine decisions.

## 4. Feature Development Workflow

Trigger:

    build feature from docs/features/<feature>.md

Workflow:

### Phase 1: Understand

1. Read the feature specification.
2. Inspect existing implementation.
3. Identify reusable components.
4. Identify affected applications.
5. Identify backend dependencies.
6. Identify missing requirements.

Do not assume that existing features are absent.

### Phase 2: Clarify

Use relevant skills to review the specification.

Ask focused questions about:

- User flows
- Business rules
- Data requirements
- Error states
- Permissions
- Cross-feature interactions

Group related questions.

Provide recommended options.

Do not ask questions whose answers are already available
in the repository or specification.

### Phase 3: Finalize Specification

Update the feature document with:

- Functional requirements
- User flows
- UI behavior
- Data models
- API contracts
- Validation rules
- Error handling
- Acceptance criteria

Do not redesign approved Stitch interfaces.

### Phase 4: Plan

Create small, independently verifiable tasks.

Identify:

- Database changes
- Backend changes
- Shared contracts
- Mobile implementation
- Web implementation
- Tests

Avoid unnecessary planning documents.

### Phase 5: Implement

Use feature-based GitHub Flow.

1. Check repository status.
2. Preserve existing changes.
3. Create a feature branch.
4. Implement incrementally.
5. Run relevant tests.
6. Fix failures.
7. Verify the final diff.
8. Commit focused changes.
9. Push the feature branch.
10. Create a pull request when authorized.

Never bypass required checks or branch protections.

### Phase 6: Verify

Run relevant checks:

    pnpm typecheck
    pnpm lint
    pnpm test
    pnpm build

Use the actual scripts defined in package.json.

If a command does not exist:

- Inspect the workspace configuration.
- Run the appropriate available checks.
- Report missing coverage honestly.

Do not claim tests passed unless they were executed.

### Phase 7: Complete

Provide a concise report:

- Implemented
- Tests performed
- Test results
- Remaining issues
- Pull request status

Do not report unverified functionality as complete.

## 5. Architecture Rules

### Backend

Location:

    apps/api

Rules:

- Hono handles HTTP routes.
- Business logic belongs in services.
- Database access belongs in repositories.
- Validate request payloads.
- Enforce authorization server-side.
- Use idempotency for operations that require it.
- Keep API responses consistent.

### Mobile

Location:

    apps/mobile

Rules:

- Use Expo Router.
- Use React Native components.
- Respect platform permissions.
- Reuse shared business contracts.
- Follow approved Stitch designs.
- Handle loading, empty and error states.
- Avoid Web-only APIs.

### Web

Location:

    apps/web

Rules:

- Reuse shared contracts.
- Maintain feature parity where required.
- Use responsive layouts.
- Follow approved Web designs.
- Do not duplicate backend business logic.

### Shared Packages

Location:

    packages/

Rules:

- Share types and validation schemas.
- Share platform-independent business logic.
- Avoid platform-specific dependencies.
- Keep package boundaries explicit.

## 6. UI Design Rules

Approved Stitch designs are the visual source of truth.

Agents must:

- Preserve layout hierarchy.
- Preserve design tokens.
- Preserve component structure.
- Preserve spacing and typography.
- Preserve navigation behavior.

Feature documents define functional behavior.

Do not redesign approved screens without authorization.

## 7. Database Rules

- Use migrations for schema changes.
- Never silently modify production data.
- Preserve historical health records.
- Avoid destructive migrations without approval.
- Use transactions where supported and appropriate.
- Apply indexes based on actual query patterns.

## 8. Authentication

Use Better Auth.

Rules:

- Reuse existing authentication flows.
- Validate sessions on protected endpoints.
- Never trust client-provided user IDs.
- Do not expose secrets.
- Do not implement duplicate authentication systems.
- Follow existing authorization conventions.

## 9. AI Feature Rules

AI outputs must not be treated as guaranteed facts.

### Meal Analysis

- AI analyzes food images.
- Users can review and correct results.
- Nutrition estimates must be clearly identified.
- Do not implement voice meal logging.

### AI Coach

- Use user health preferences and limitations.
- Do not diagnose medical conditions.
- Validate camera permissions.
- Handle unsupported device capabilities.
- Keep user safety constraints explicit.

## 10. Context Efficiency

- Read only relevant files.
- Avoid repeatedly scanning the repository.
- Avoid unnecessary subagents.
- Keep tasks small and focused.
- Reuse established decisions.
- Do not repeat completed analysis.
- Prefer direct implementation over excessive planning.

## 11. Definition of Done

A feature is complete only when:

- Requirements are implemented.
- Relevant tests pass.
- Type checking passes.
- No known critical regressions remain.
- Documentation is updated.
- Approved UI is respected.
- Changes are reviewed through the required Git workflow.

If verification is blocked, report the feature as
partially verified rather than complete.
