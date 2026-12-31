import { z } from "zod";

export const authErrorCodeSchema = z.enum([
  "UNAUTHENTICATED",
  "FORBIDDEN",
  "INVALID_CREDENTIALS",
  "EMAIL_NOT_VERIFIED",
  "RATE_LIMITED",
  "VALIDATION_ERROR",
  "SESSION_EXPIRED",
  "PROVIDER_UNAVAILABLE",
  "OTP_DELIVERY_FAILED",
  "INTERNAL_ERROR",
]);

export type AuthErrorCode = z.infer<typeof authErrorCodeSchema>;

export const authErrorSchema = z.object({
  error: z.object({
    code: authErrorCodeSchema,
    message: z.string(),
  }),
});

export type AuthError = z.infer<typeof authErrorSchema>;

export const publicUserSchema = z.object({
  id: z.string(),
  email: z.string().email(),
  emailVerified: z.boolean(),
  displayName: z.string(),
  avatarUrl: z.string().url().nullable(),
});

export type PublicUser = z.infer<typeof publicUserSchema>;

export const currentUserResponseSchema = z.object({
  user: publicUserSchema,
  token: z.string().optional(),
});

export type CurrentUserResponse = z.infer<typeof currentUserResponseSchema>;

export const sessionInfoSchema = z.object({
  id: z.string(),
  expiresAt: z.string().datetime(),
  createdAt: z.string().datetime(),
  current: z.boolean(),
});

export type SessionInfo = z.infer<typeof sessionInfoSchema>;

export const listSessionsResponseSchema = z.object({
  sessions: z.array(sessionInfoSchema),
});

export type ListSessionsResponse = z.infer<typeof listSessionsResponseSchema>;

export const emailSchema = z.string().trim().toLowerCase().email();

export const sendOtpRequestSchema = z.object({
  email: emailSchema,
  type: z.literal("sign-in"),
});

export type SendOtpRequest = z.infer<typeof sendOtpRequestSchema>;

export const sendOtpResponseSchema = z.object({
  success: z.literal(true),
});

export type SendOtpResponse = z.infer<typeof sendOtpResponseSchema>;

export const verifyOtpRequestSchema = z.object({
  email: emailSchema,
  otp: z.string().regex(/^\d{6}$/),
});

export type VerifyOtpRequest = z.infer<typeof verifyOtpRequestSchema>;

export const otpSignInResponseSchema = z.object({
  user: publicUserSchema,
  token: z.string().optional(),
});

export type OtpSignInResponse = z.infer<typeof otpSignInResponseSchema>;

export const OAuthProviderSchema = z.enum(["google", "facebook"]);

export type OAuthProvider = z.infer<typeof OAuthProviderSchema>;

export const socialAuthRequestSchema = z.object({
  provider: OAuthProviderSchema,
  callbackURL: z.string().optional(),
  idToken: z.string().optional(),
  accessToken: z.string().optional(),
});

export type SocialAuthRequest = z.infer<typeof socialAuthRequestSchema>;

export const signOutResponseSchema = z.object({
  success: z.literal(true),
});

export type SignOutResponse = z.infer<typeof signOutResponseSchema>;

export const authSessionStateSchema = z.enum([
  "loading",
  "signed-out",
  "signed-in",
  "session-expired",
  "provider-callback-failed",
  "network-unavailable",
]);

export type AuthSessionState = z.infer<typeof authSessionStateSchema>;
