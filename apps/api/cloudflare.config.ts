import { bindings, defineConfig } from 'cf/config'
import * as entrypoint from './src/index.ts' with { type: 'cf-worker' }

export default defineConfig({
  worker: {
    name: 'api',
    compatibilityDate: '2026-12-17',
    entrypoint,
    env: {
      DB: bindings.d1({ name: 'aivo-db', id: '81d02fe0-4655-41ae-998c-d8fb805916a9' }),
      EMAIL: bindings.sendEmail({
        allowedSenderAddresses: ['noreply@aivo.website'],
      }),
      AI: bindings.ai(),
      BETTER_AUTH_SECRET: bindings.secret(),
      BETTER_AUTH_URL: bindings.text('http://localhost:8787'),
      ALLOWED_ORIGINS: bindings.text('http://localhost:5173,http://localhost:5174,exp://localhost:8081'),
      EMAIL_FROM: bindings.text('noreply@aivo.website'),
      GOOGLE_CLIENT_ID: bindings.secret(),
      GOOGLE_CLIENT_SECRET: bindings.secret(),
      FACEBOOK_CLIENT_ID: bindings.secret(),
      FACEBOOK_CLIENT_SECRET: bindings.secret(),
    }
  }
})
