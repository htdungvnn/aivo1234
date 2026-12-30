# AIVO

AI-Powered Fitness & Nutrition Platform

AIVO helps users improve their fitness and nutrition
through personalized planning, food analysis,
health tracking and AI-assisted exercise coaching.

## Core Features

### AI Meal Analysis

- Analyze meals from photos.
- Estimate calories and macronutrients.
- Review and correct AI results.
- Track daily nutrition.
- Maintain meal history.

### Meal Planning

- Personalized meal recommendations.
- Nutrition goals.
- Dietary preferences.
- Allergy-aware recommendations.
- Daily meal planning.

### AI Fitness Coach

- Personalized workout guidance.
- Camera-based pose analysis.
- Exercise repetition tracking.
- Form feedback.
- Adaptive workout recommendations.

### Daily Plan

- Daily workout schedule.
- Meal planning.
- Health goals.
- Progress tracking.
- Personalized recommendations.

### Health Dashboard

- Weight tracking.
- BMI.
- Body composition.
- Health trends.
- Goal progress.
- AI health insights.

### Settings

- Account profile.
- Health profile.
- Subscription.
- Application preferences.
- Privacy and security.

## Technology Stack

| Layer             | Technology          |
| ----------------- | ------------------- |
| Monorepo          | Turborepo           |
| Package Manager   | pnpm                |
| Language          | TypeScript          |
| Mobile            | Expo + React Native |
| Mobile Navigation | Expo Router         |
| Web               | React               |
| Backend           | Hono                |
| Runtime           | Cloudflare Workers  |
| Database          | Cloudflare D1       |
| Object Storage    | Cloudflare R2       |
| Authentication    | Better Auth         |

## Project Structure

    aivo/
    ├── apps/
    │   ├── api/
    │   ├── web/
    │   └── mobile/
    │
    ├── packages/
    │   └── ...
    │
    ├── docs/
    │   └── features/
    │
    ├── AGENTS.md
    ├── README.md
    ├── package.json
    ├── pnpm-workspace.yaml
    └── turbo.json

The packages directory contains shared workspace packages.
Refer to the repository for the current package names.

## Getting Started

### Requirements

- Node.js compatible with the repository
- pnpm
- Git
- Cloudflare account
- Xcode for iOS development
- Android Studio for Android development

### Install Dependencies

    pnpm install

### Development

Inspect available workspace scripts:

    pnpm run

Run the API:

    pnpm --filter api dev

Run the Web application:

    pnpm --filter web dev

Run the Mobile application:

    pnpm --filter mobile dev

Commands depend on the scripts defined in each workspace.

## Environment Configuration

Environment variables must be configured according
to the requirements of each application.

Never commit:

- API keys
- Authentication secrets
- Production credentials
- Private service tokens

Use environment-specific configuration.

## Development Workflow

AIVO uses feature-based GitHub Flow.

### Branching

Create a feature branch:

    git switch -c feature/<feature-name>

### Implementation

1. Read the feature specification.
2. Follow AGENTS.md.
3. Implement the feature.
4. Add relevant tests.
5. Run verification.
6. Review the changes.
7. Commit the implementation.
8. Open a pull request.

### Verification

Run the checks supported by the repository:

    pnpm typecheck
    pnpm lint
    pnpm test
    pnpm build

Do not bypass required CI checks.

## Feature Documentation

Feature specifications are stored in:

    docs/features/

Examples:

    docs/features/
    ├── health-dashboard-mobile-design.md
    ├── meal-plan-mobile-design.md
    └── settings-mobile-design.md

The exact inventory depends on the documents
currently committed to the repository.

Each specification should describe:

- Feature overview
- User flows
- UI behavior
- Business rules
- Data models
- API requirements
- Error handling
- Acceptance criteria

## AI-Assisted Development

AIVO supports specification-driven development.

Example request:

    build feature from docs/features/
