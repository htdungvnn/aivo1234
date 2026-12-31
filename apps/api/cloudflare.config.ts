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
    }
  }
})
