# AIVO Settings: Mobile-First Feature Design

**Feature:** Account, Health Profile, Subscription & Application Settings  
**Platform:** Expo + React Native (iOS & Android)  
**Backend:** Hono + Cloudflare Workers + D1  
**Authentication:** Better Auth  
**Status:** Feature Design Specification

@Stitch UI :
https://stitch.google.com/projects/15267765262943648802?node-id=340ea1f038ab4da6a4418983dbcf265d

## Design principles

The supplied approved Stitch/HTML is the **visual source of truth**. Keep its dark theme, orange accents, spacing, section order, cards, and shared bottom navigation. Implement the screen with React Native components, not HTML or Tailwind CDN. Values such as Alex Mercer, $19.99, dates, and biometric measurements in the mockup are placeholders, not actual account data.

- Mobile first; support Safe Area, small screens, accessibility and loading/empty/error states.
- Separate authentication identity, health profile, billing entitlements, and local application preferences.
- Preserve user history when settings change.
- Validate changes on the backend and request confirmation for consequential operations.

## 1. Screen structure

| Section            | Component                | UI content and interaction                                                                             |
| ------------------ | ------------------------ | ------------------------------------------------------------------------------------------------------ |
| Header             | `SettingsHeader`         | Avatar, localized date, title, notifications                                                           |
| Account Profile    | `AccountProfileCard`     | Avatar, display name, email, phone, public account ID, Edit, Copy                                      |
| Health Profile     | `HealthProfileSection`   | Height, weight, DOB, fitness/activity levels, limitations, dietary preferences, allergies, sync status |
| Subscription       | `SubscriptionCard`       | Plan, status, price, benefits, renewal date, Manage                                                    |
| App Preferences    | `AppPreferencesSection`  | Language, theme, units, notifications, voice feedback, camera                                          |
| Privacy & Security | `PrivacySecuritySection` | Export Data, Manage Permissions, Delete Account, Logout                                                |
| Navigation         | `BottomNavigation`       | Shared five-tab navigation, Settings active                                                            |

### Design tokens

| Token             | Value     |
| ----------------- | --------- |
| Background        | `#111317` |
| Surface           | `#1E2023` |
| Surface Low       | `#1A1C1F` |
| Primary Container | `#FF6B00` |
| Primary           | `#FFB693` |
| Tertiary          | `#9CCAFF` |
| Text              | `#E2E2E6` |
| Secondary Text    | `#E2BFB0` |
| Error             | `#FFB4AB` |
| Heading           | Manrope   |
| Body              | Inter     |

## 2. Account Profile

Better Auth owns identity and session data. The application profile adds non-authentication fields. Do not maintain an independent mutable copy of the user's email as an identity source.

```ts
type AccountProfile = {
  id: string;
  publicAccountId: string;
  displayName: string;
  email: string;
  emailVerified: boolean;
  phoneNumber: string | null;
  phoneVerified: boolean;
  avatarUrl: string | null;
  createdAt: string;
  updatedAt: string;
};
```

**Edit** opens an account form with display name, avatar, email and phone. Validate input, submit via authenticated API, refresh profile cache only on confirmed success. Changing an authentication email requires the Better Auth verification flow; use the configured Cloudflare Email Service OTP delivery where the installed Better Auth flow supports it. Phone verification is required if phone is used for authentication. Account ID is read-only.

**Avatar:** Take Photo, Choose Library, Remove. Upload only supported image types and bounded sizes to an authorized endpoint; store objects in R2 with server-generated keys and remove superseded assets under retention policy.

**Copy:** Copy the public support-friendly account ID with a native Clipboard API; show `Copied` briefly. Do not expose an internal database key unnecessarily.

## 3. Health Profile

```ts
type ActivityLevel =
  | "sedentary"
  | "lightly_active"
  | "moderately_active"
  | "very_active"
  | "extremely_active";

type HealthProfile = {
  userId: string;
  heightCm: number | null;
  dateOfBirth: string | null;
  fitnessLevel: "beginner" | "intermediate" | "advanced" | null;
  activityLevel: ActivityLevel | null;
  trainingDaysPerWeek: number | null;
  trainingLimitations: {
    id: string;
    bodyArea: string;
    description?: string;
    userReported: boolean;
  }[];
  dietaryPreferences: string[];
  allergies: {
    id: string;
    allergenCode: string;
    displayName: string;
    notes?: string;
  }[];
  updatedAt: string;
};
```

| Field                | Edit behavior                                                                | Downstream impact                                                                       |
| -------------------- | ---------------------------------------------------------------------------- | --------------------------------------------------------------------------------------- |
| Height               | Native numeric input; convert ft/in to cm, validate positive/plausible value | Recalculate BMI, not historical weight                                                  |
| Weight               | Open Weight Tracking and append a dated `WeightRecord`                       | Health Overview, trends, goal progress                                                  |
| Date of birth        | Native date picker; disallow future dates; apply product age policy          | Age-dependent features only when appropriate                                            |
| Fitness level        | Beginner / Intermediate / Advanced, user-selected                            | Future Coach and Daily Plan recommendations                                             |
| Activity level       | Separate general activity from training days per week (0–7)                  | Planning and nutrition estimates                                                        |
| Training limitations | Add/edit/remove user-reported body areas and notes                           | Exercise filtering; never diagnose an injury                                            |
| Dietary preferences  | Multi-select compatible preferences                                          | Future meal recommendations, not past logs                                              |
| Allergies            | Structured allergens and optional notes                                      | Flag/avoid known allergens in meal suggestions; never guarantee safety from photo alone |

### Weight history

```ts
type WeightRecord = {
  id: string;
  userId: string;
  weightKg: number;
  measuredAt: string;
  source: "manual" | "apple_health" | "health_connect";
};
```

Weight is time-series data. Editing the current weight must not overwrite historical records. Handle duplicates and data source conflicts explicitly.

### Biometric Sync label

The mockup's **Biometric Sync On** should refer to _health data synchronization_, not Face ID/Touch ID authentication. Display actual connection state: `connected`, `disconnected`, `permission_required`, `syncing`, or `error`. Never show connected without consent and an active integration.

## 4. Subscription

The mockup's `AIVO Pro`, `$19.99/month`, and renewal date are demo data. Display billing catalog and provider-backed subscription data, not hardcoded text. Previously proposed AIVO Vietnam prices are **not yet approved billing prices**: Free 0đ, Pro 99.000đ/month or 799.000đ/year, Premium 199.000đ/month or 1.599.000đ/year.

```ts
type Subscription = {
  id: string;
  userId: string;
  plan: "free" | "pro" | "premium";
  status: "trialing" | "active" | "past_due" | "cancelled" | "expired";
  billingPeriod: "monthly" | "yearly" | null;
  currency: string;
  amount: number;
  currentPeriodEnd: string | null;
  cancelAtPeriodEnd: boolean;
  provider: "apple" | "google" | "web" | null;
};

type UserEntitlements = {
  aiMealAnalysisDailyLimit: number;
  aiCoachMinutesDailyLimit: number;
  advancedInsightsEnabled: boolean;
  personalizedMealPlanEnabled: boolean;
};
```

- Backend resolves entitlements; the client must not grant features based only on plan name.
- Subscription benefits in the card must reflect actual entitlements. Do not claim “unlimited” when usage limits apply.
- **Manage Subscription** opens Apple, Google Play, or the Web billing portal according to purchase provider.
- Cancelling renewal does not automatically mean immediate loss of paid access; display the provider-confirmed entitlement end date.
- Deleting the app or account must not be presented as automatically cancelling store billing.

## 5. App Preferences

```ts
type CameraPreferences = {
  preferredCamera: "front" | "back";
  resolution: "hd" | "full_hd";
  targetFps: 30 | 60;
};

type AppPreferences = {
  language: string;
  theme: "dark" | "light";
  measurementSystem: "metric" | "imperial";
  notificationsEnabled: boolean;
  voiceFeedbackEnabled: boolean;
  camera: CameraPreferences;
};
```

| Preference     | Behavior                                                                                                                       |
| -------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| Language       | Open language picker; proposed initial English and Vietnamese; persist and localize UI and supported AI messages               |
| Theme          | Change actual application theme, not just selected button; default dark; do not invent an unapproved light design              |
| Units          | Persist metric/imperial choice; keep canonical backend values in kg/cm; convert display and input fields                       |
| Notifications  | Check OS permission, request if appropriate, persist preference; disabling app reminders does not revoke OS permission         |
| Voice feedback | Controls AI Coach text-to-speech only, **not** Meal Voice Logging; text feedback remains visible                               |
| Camera         | Select preferred camera, resolution, target FPS; detect device capability and safely fall back (e.g. 30 FPS if 60 unsupported) |

Conversion reference:

```ts
const kgToLb = (kg: number) => kg * 2.2046226218;
const cmToInches = (cm: number) => cm / 2.54;
```

Keep notification categories separately configurable when supported: workout, meal, daily plan, progress; security-critical notices require a distinct policy.

## 6. Privacy & Security

### Export Data

1. Authenticated user selects export scope: account, health profile, weight history, meal logs, workouts, daily plans, preferences.
2. Re-authenticate when warranted; create an asynchronous export job.
3. Produce JSON for structured data and CSV for measurements.
4. Provide a short-lived authorized download; expire and delete temporary exports.
5. Do not log exported health data or include records belonging to another user.

### Manage Permissions

Show actual permission state for camera, photo library, notifications, and Apple Health/Health Connect. Request permission only when needed. If denied permanently, provide a link to OS Settings. Disconnecting a source does not silently delete previously imported data; provide a separate deletion choice.

### Delete Account

This is a consequential, irreversible workflow:

1. Show which data will be removed and what may be retained under policy.
2. Require explicit confirmation and re-authentication.
3. Mark account for deletion and revoke sessions/access promptly.
4. Process related records in D1 and objects in R2; track `requested`, `processing`, `completed`, `failed`.
5. Show how to cancel Apple/Google subscriptions independently where applicable.
6. Provide a truthful completion or pending status; do not imply instant physical deletion if background work remains.

### Logout

Call Better Auth's supported sign-out flow, clear secure local credentials and private caches, then route to sign-in. Logout does not delete account data or cancel billing. Prevent back-navigation into private cached screens.

## 7. Cross-feature effects

| Changed setting                 | Affected feature                          |
| ------------------------------- | ----------------------------------------- |
| Height                          | Health Dashboard BMI                      |
| Weight                          | Weight history, Health Goals, Trends      |
| Fitness / activity level        | AI Coach, Daily Plan, nutrition estimates |
| Training limitations            | AI Coach exercise suggestions             |
| Dietary preferences / allergies | Meal Plan and AI food suggestions         |
| Units                           | Health Dashboard and related input forms  |
| Voice feedback / camera         | AI Coach runtime                          |
| Notifications                   | Daily Plan reminders                      |
| Subscription                    | Server-side feature entitlements          |

Do not mutate completed workout sessions, confirmed meal logs, or past daily plans when preferences change. Re-generation of future plans follows preview and confirmation rules.

## 8. Proposed API contracts

| Method      | Path                                | Purpose                               |
| ----------- | ----------------------------------- | ------------------------------------- |
| GET         | `/api/v1/settings`                  | Aggregate settings view               |
| GET / PATCH | `/api/v1/account/profile`           | Read/update application profile       |
| POST        | `/api/v1/account/avatar`            | Authorized avatar upload              |
| GET / PATCH | `/api/v1/health/profile`            | Read/update health profile            |
| GET         | `/api/v1/subscription`              | Provider-verified subscription        |
| GET         | `/api/v1/subscription/entitlements` | Current feature permissions           |
| GET / PATCH | `/api/v1/preferences`               | Read/update preferences               |
| POST        | `/api/v1/account/export`            | Request data export                   |
| GET         | `/api/v1/account/export/:id`        | Export status and authorized download |
| POST        | `/api/v1/account/delete`            | Begin confirmed deletion workflow     |

Use Better Auth's own sign-out and identity change endpoints where available. Do not duplicate auth endpoints just to match naming conventions.

```ts
type SettingsResponse = {
  account: AccountProfile;
  healthProfile: HealthProfile;
  subscription: Subscription | null;
  entitlements: UserEntitlements;
  preferences: AppPreferences;
  integrations: {
    appleHealthConnected: boolean;
    healthConnectConnected: boolean;
  };
};
```

**Backend requirements:** authentication, ownership checks, field-level authorization, validation, idempotency where appropriate, safe secrets, privacy-preserving logs, concurrency control and error handling. Only return data needed by the current screen.

## 9. Expo Router structure

```text
apps/mobile/app/
  (tabs)/settings.tsx
  settings/
    account.tsx
    health-profile.tsx
    subscription.tsx
    language.tsx
    camera.tsx
    permissions.tsx
    export.tsx
    delete-account.tsx
```

Suggested feature modules:

```text
features/settings/
  components/
    AccountProfileCard.tsx
    HealthProfileSection.tsx
    SubscriptionCard.tsx
    AppPreferencesSection.tsx
    PrivacySecuritySection.tsx
  hooks/
    useSettings.ts
    usePreferences.ts
  services/
    settings-api.ts
    account-api.ts
  types/
    settings.types.ts
```

Keep shared navigation and design tokens in existing common modules; inspect repository conventions before adding folders or new dependencies.

## 10. Implementation phases

1. **UI fidelity:** Render approved sections and states using real React Native components.
2. **Account:** Better Auth profile read/update, email verification, avatar and copy ID.
3. **Health profile:** Validated field editing, time-series weight records, cross-feature invalidation.
4. **Preferences:** Persisted language, units, theme, notifications, TTS and camera settings.
5. **Subscription:** Provider-backed status and entitlements, correct management deep links.
6. **Privacy:** Permission management, export workflow, re-authenticated deletion and logout.
7. **Hardening:** Device tests, security tests, accessibility and offline/error handling.

## 11. Acceptance criteria

- [ ] Settings UI matches approved Stitch layout and tokens.
- [ ] Profile values are loaded from the authenticated user, not mock data.
- [ ] Email changes require verification; avatar upload is authorized.
- [ ] Weight entry creates a record without overwriting history.
- [ ] Height, activity, limitations, preferences and allergies validate correctly.
- [ ] Health sync status matches real permissions and connection state.
- [ ] Subscription status, price, benefits and renewal date match provider data.
- [ ] Feature access is enforced by the backend, not client-side plan text.
- [ ] Theme, units, language, voice and camera settings take effect and persist.
- [ ] Camera capability fallback and notification permission denial are handled.
- [ ] Export contains only the user's authorized data and expires securely.
- [ ] Delete Account requires confirmation/re-authentication and tracks completion.
- [ ] Logout revokes session and clears private client state.
- [ ] Loading, empty, error and offline states are usable.
- [ ] Changes do not rewrite historical meal/workout records.
- [ ] Unit, integration and representative iOS/Android tests pass.

## 12. Decisions still open

- Confirm production billing provider(s), catalog, currency and final AIVO plan entitlements.
- Confirm whether light theme has an approved Stitch design.
- Confirm phone verification and supported health integrations for MVP.
- Confirm account deletion retention/grace-period policy and export file lifetime.

**Implementation rule:** Follow feature-based GitHub Flow in a focused branch, verify relevant tests/CI, submit a PR, preserve unrelated work and do not bypass branch protections.
