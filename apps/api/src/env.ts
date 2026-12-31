export interface EmailSendBinding {
  send(message: {
    to: string;
    from: string;
    subject: string;
    text: string;
  }): Promise<void>;
}

export interface ApiEnv {
  DB: D1Database;
  EMAIL: EmailSendBinding;
  AI?: Ai;
  BETTER_AUTH_SECRET: string;
  BETTER_AUTH_URL?: string;
  ALLOWED_ORIGINS?: string;
  EMAIL_FROM?: string;
  GOOGLE_CLIENT_ID?: string;
  GOOGLE_CLIENT_SECRET?: string;
  FACEBOOK_CLIENT_ID?: string;
  FACEBOOK_CLIENT_SECRET?: string;
}
