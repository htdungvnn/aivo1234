# AIVO Authentication & Authorization Specification

@Stitch MCP UI:
Web :
https://stitch.google.com/projects/15267765262943648802?node-id=ef720942dbe6439d85e778c3d0ea6033
Mobile :
https://stitch.google.com/projects/15267765262943648802?node-id=bdfab53e860c4ba38be9f48e79955203

**Status:** Approved v1 architecture and product decisions (2026-12-30); implementation complete, pending Cloudflare deployment verification
**Scope:** `apps/api` (Hono on Cloudflare Workers), `apps/web` (React), `apps/mobile` (Expo React Native), `packages/contracts` (Zod)
**Source of truth:** Shared backend API and shared contracts. This document specifies behavior, not an implementation claim.

## 1. Goals

- One identity and user account across Web and Mobile.
- Secure sign-in, sign-out, session renewal, and account recovery.
- Consistent authorization and error contracts for all clients.
- No credentials or long-lived secrets in source control or client bundles.

## 2. Proposed architecture

| Layer                | Responsibility                                                                                                                         |
| -------------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| `apps/api`           | Own identity integration, session validation, auth routes, user mapping, authorization and audit events.                               |
| `apps/web`           | Login UI, authenticated routing, browser session handling.                                                                             |
| `apps/mobile`        | Login UI, deep-link callback handling, secure token/session storage.                                                                   |
| `packages/contracts` | Shared auth request/response schemas, errors and user DTOs.                                                                            |
| Database             | Users, identity links, sessions or provider session references, verification and recovery records as required by chosen auth provider. |

**Chosen:** Better Auth owns authentication and OTP validation; Cloudflare Email Service send binding delivers OTP email from the API Worker. Confirm the D1 adapter and runtime compatibility in the repository before coding. No separate public mail Worker is necessary unless isolation becomes a requirement.

## 3. Authentication methods

### Approved v1 decisions (2026-12-30)

- **Authentication methods:** Email OTP (passwordless, primary) + Google OAuth + Facebook OAuth. No email/password login, no separate registration flow, no Apple sign-in or passkeys in v1. Social buttons follow the approved Stitch designs; OAuth flows are enabled only when provider credentials are configured, and unavailable providers return a neutral `PROVIDER_UNAVAILABLE` error rather than exposing configuration.
- **Email verification:** Mandatory. Completing OTP verification creates the account (if new) and establishes the session; no unverified session is issued.
- **Session policy:** 30-day expiry (`session.expiresIn = 60 * 60 * 24 * 30`, `updateAge = 0`), logout revokes the current session only. Web uses Secure, HttpOnly, SameSite=Lax cookies via Better Auth's Cookie cache-capable client; Mobile uses `expo-secure-store` for the session token and Bearer authentication.
- **Implementation scope:** Full stack — `packages/contracts`, `apps/api`, `apps/web`, `apps/mobile`, tests.
- **Deferred / open:** Account deletion and data retention policy must be finalized before production release. Cloudflare Email Service sending domain, SPF/DKIM/DMARC, D1 binding, and OAuth credentials must be provisioned in Cloudflare before live deployment.

### Initial release (v1)

- Email OTP as the primary passwordless sign-in method; no password login.
- Google and Facebook sign-in on Web and Mobile (conditional on configured Better Auth social providers).
- Email verification with OTP; password-reset OTP is not applicable in v1.

### Later / optional

- Apple sign-in (subject to iOS product requirements).
- Passkeys and MFA.
- Account linking between password and social identity, with explicit verification.

**Decisions required:** Confirm whether password login and Google/Apple sign-in are in v1. Email OTP is selected; verification must be completed before granting a verified identity.

## 4. Core flows

### Register

1. Client validates required fields and sends registration request over HTTPS.
2. API validates input, normalizes email and applies rate limiting.
3. Auth service creates identity and sends verification challenge.
4. Client shows a neutral confirmation screen; never exposes whether an unrelated email exists.
5. Verification updates the account state and allows the configured sign-in flow.

### Sign in

1. Client submits credentials or starts provider OAuth flow.
2. API/provider validates identity, including any verification or MFA requirement.
3. Establish session using the client-specific secure transport.
4. Client fetches `GET /auth/me` and routes to the intended screen.
5. Rejected requests return a consistent error without leaking account existence.

### Session management

- **Web:** Prefer Secure, HttpOnly, SameSite cookies; implement CSRF protection where cookie-authenticated mutations require it.
- **Mobile:** Use OS-backed secure storage (for example, Expo SecureStore) for any refresh/session credential; never AsyncStorage for secrets.
- Rotate/revoke refresh credentials when supported. Define idle and absolute expiry in configuration.
- On `401`, attempt at most one coordinated refresh, then clear local auth state and navigate to sign-in.
- Sign-out revokes the current session server-side and clears client state.
- Support sign-out of all sessions as a future or initial security feature based on product decision.

### Forgot password

1. User requests reset with email.
2. Always return a generic response.
3. Send short-lived, single-use reset challenge.
4. Validate challenge, update password, revoke existing sessions according to policy.
5. Log the security event without storing passwords or reset tokens in logs.

## 5. Proposed API contract

Use provider-native routes if the chosen library owns the flow; do not duplicate them. Application-facing endpoints may be exposed through a versioned prefix such as `/api/v1`.

| Operation                 | Method / path                      | Response                |
| ------------------------- | ---------------------------------- | ----------------------- |
| Current user              | `GET /api/v1/auth/me`              | `200 { user }` or `401` |
| Sign out                  | `POST /api/v1/auth/logout`         | `204`                   |
| List sessions (optional)  | `GET /api/v1/auth/sessions`        | `200 { sessions: [] }`  |
| Revoke session (optional) | `DELETE /api/v1/auth/sessions/:id` | `204`                   |

Example public user DTO (never return password hashes, tokens or provider secrets):

```json
{
  "id": "usr_123",
  "email": "user@example.com",
  "emailVerified": true,
  "displayName": "Example User",
  "avatarUrl": null
}
```

Standard error shape:

```json
{
  "error": {
    "code": "UNAUTHENTICATED",
    "message": "Authentication required"
  }
}
```

Suggested codes: `UNAUTHENTICATED`, `FORBIDDEN`, `INVALID_CREDENTIALS`, `EMAIL_NOT_VERIFIED`, `RATE_LIMITED`, `VALIDATION_ERROR`, `SESSION_EXPIRED`. Do not expose whether an email is registered in recovery responses.

## 6. Authorization

- All user-owned AIVO resources (meals, nutrition, coach sessions, health data) must be scoped to the authenticated user ID on the server.
- Never trust a client-supplied `userId` as proof of ownership.
- Distinguish `401` (not authenticated) from `403` (authenticated but not allowed).
- Admin or support roles are **not** enabled by default; design role checks only if a real product requirement exists.
- Validate resource ownership on read, write, update and delete.

## 7. Data and security requirements

- Passwords, if handled by the selected auth service, must use its vetted password hashing and verification implementation.
- Require HTTPS in production. Validate OAuth state, PKCE and redirect URI allowlists.
- Rate-limit sign-in, registration, verification and reset endpoints; monitor abuse.
- Protect cookies and CSRF-sensitive routes; configure CORS with explicit allowed origins, not wildcard credentials.
- Keep auth secrets in Cloudflare secret bindings and local `.dev.vars` (gitignored).
- Minimize PII in logs. Record auth security events with timestamp, event type and opaque account/session identifiers.
- Define data retention, deletion and account-deletion behavior before production release.

## 8. Client UX states

- Loading / checking session
- Signed out
- Signed in
- Email verification pending
- Password recovery pending / complete
- Session expired
- Provider callback failed
- Network unavailable / retry

Both clients must use consistent wording and backend error semantics; platform-specific navigation is allowed.

## 9. Implementation slices

1. **Decision + contracts:** Choose provider, session model, database, auth methods; define schemas and error codes.
2. **Backend:** Migrations, provider integration, routes, session middleware, user ownership checks, rate limiting.
3. **Web:** Login/register/recovery pages, cookie flow, guards, tests.
4. **Mobile:** Login/register/recovery screens, deep links, secure storage, resume/refresh handling, tests.
5. **Hardening:** End-to-end flows, token revocation, abuse tests, cross-client consistency, deployment secrets and monitoring.

## 10. Acceptance criteria

- A user can register, verify and sign in using each approved method.
- Web and Mobile resolve the same user identity through the API.
- Session survives an ordinary app restart according to configured expiry, but not revocation.
- Logout invalidates the session; protected API calls return `401` afterward.
- Password reset challenge is single-use and expires.
- User A cannot read or modify user B's meals, health data or coach records.
- No secret appears in Git, public client bundles, API responses or logs.
- Unit, integration and representative Web/Mobile end-to-end tests pass in CI.

### Approved v1 decisions (see §3)

1. Authentication provider: **Better Auth (chosen)**; exact version and D1 adapter pinned in `apps/api/package.json`.
2. Initial sign-in methods: **Email OTP + Google + Facebook** (no password login).
3. Database for auth persistence: **Cloudflare D1**.
4. Session lifetime: **30 days**, remember-me is implicit (30-day session), logout revokes **current session only**.
5. Email verification: **mandatory** before any session is granted.
6. Account deletion and data retention: **deferred**; must be defined before production release.

Implementation proceeds through a feature branch, tests/CI, and a PR without bypassing repository protections or modifying unrelated work.

## 12. Chosen OTP delivery: Better Auth + Cloudflare Email Service

**Architecture decision:** `apps/api` (Hono Worker) invokes Better Auth's `emailOTP` plugin. Its `sendVerificationOTP` callback calls the Cloudflare **Email Service** `send_email` binding (`env.EMAIL.send`). Better Auth creates, validates, expires and consumes the OTP; the email binding only delivers it. Web and Mobile call the same Better Auth endpoints. Do not implement an independent OTP generator, validation table or unauthenticated public mail-sending endpoint.

### OTP flows

| Purpose                                            | Better Auth `type`   | Behavior                                                                      |
| -------------------------------------------------- | -------------------- | ----------------------------------------------------------------------------- |
| Passwordless sign-in                               | `sign-in`            | Request email code, enter code, establish session on successful verification. |
| Email verification                                 | `email-verification` | Confirm control of the email address.                                         |
| Password recovery (only if password login enabled) | `forget-password`    | Verify code, then complete password reset via Better Auth.                    |

- Endpoint example: `POST /api/auth/email-otp/send-verification-otp` (Better Auth mounted at `/api/auth`).
- Sign-in verification uses the Better Auth `signIn.emailOtp` client method.
- The exact client method names, plugin options and migration requirements must be checked against the pinned Better Auth version.
- OTP must be short-lived, one-time-use on completion, rate-limited per email/IP and subject to a resend cooldown. Proposed policy: 5-minute expiry, 5 verification attempts, 60-second resend cooldown. Confirm against plugin capabilities.
- Never log the OTP, email content, full verification payload or tokens. Use generic recovery responses and monitor email delivery failures.

### Cloudflare configuration and prerequisites

1. Onboard a sending domain in **Cloudflare Email Service**, configure SPF/DKIM/DMARC and verify sender ownership.
2. Add an outbound email binding to the API Worker. Example for Wrangler-based configuration (adapt if AIVO uses `cloudflare.config.ts` / `cf`):

```jsonc
{
  "send_email": [
    { "name": "EMAIL", "allowed_sender_addresses": ["noreply@yourdomain.com"] },
  ],
}
```

3. On the Workers Free plan, outbound sending is restricted to verified recipient addresses. **Do not assume this is sufficient for public user OTP delivery**; verify plan and Email Service limits before launch.
4. Keep domain names and sender addresses in configuration, and any secrets in Cloudflare secret bindings. Never expose an email-sending binding to the browser or Mobile app.
5. Better Auth on Workers requires compatible Node APIs; use a supported compatibility date or `nodejs_compat`. Configure client IP from `cf-connecting-ip` for rate limiting.
6. Use a supported durable database (proposed: Cloudflare D1) for Better Auth records. Do not use eventually consistent Workers KV as Better Auth's authoritative secondary storage.

### Integration sketch (illustrative, not copy-paste complete)

```ts
import { betterAuth } from "better-auth";
import { emailOTP } from "better-auth/plugins";

// Construct auth using the current request's bindings and a verified DB adapter.
function createAuth(env: {
  EMAIL: {
    send: (message: {
      to: string;
      from: string;
      subject: string;
      text: string;
    }) => Promise<unknown>;
  };
}) {
  return betterAuth({
    // database: validated D1 adapter,
    // secret, baseURL, trustedOrigins and other required options,
    plugins: [
      emailOTP({
        async sendVerificationOTP({ email, otp, type }) {
          await env.EMAIL.send({
            to: email,
            from: "noreply@yourdomain.com",
            subject:
              type === "sign-in"
                ? "Your AIVO sign-in code"
                : "Your AIVO verification code",
            text: `Your AIVO code is ${otp}. Do not share it.`,
          });
        },
      }),
    ],
  });
}
```

**Operational safety:** Delivery failures must not be reported as successful sends; no hardcoded real domain or secrets; test provider failure, expiry, reuse, throttling and multi-client sign-in before release.

### Acceptance criteria additions

- Requesting an OTP triggers exactly one authorized outbound email attempt per accepted request.
- Valid OTP completes the intended Better Auth flow; invalid, expired and reused codes fail.
- Rate limits and resend cooldown work across Web and Mobile.
- Email delivery failure is observable without exposing OTP or account enumeration details.
- A valid session is accepted by the same Hono API for both clients.

### References

- [Better Auth Email OTP](https://better-auth.com/docs/plugins/email-otp)
- [Better Auth Cloudflare guide](https://better-auth.com/docs/guides/cloudflare)
- [Cloudflare Email Service Workers API](https://developers.cloudflare.com/email-service/api/send-emails/workers-api/)
- [Cloudflare Email Service send bindings](https://developers.cloudflare.com/email-service/configuration/send-bindings/)
- [Cloudflare Email Service setup](https://developers.cloudflare.com/email-service/get-started/send-emails/)
