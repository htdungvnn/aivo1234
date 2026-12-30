import { bindings, defineConfig } from 'cf/config'
import * as entrypoint from './src/index.ts' with { type: 'cf-worker' }

export default defineConfig({
  worker: {
    name: 'api',
    compatibilityDate: '2026-12-17',
    entrypoint,
    env: {
      DB: bindings.d1({ name: 'aivo-auth' }),
      EMAIL: bindings.sendEmail({
        allowedSenderAddresses: ['noreply@aivo.app'],
      }),
    }
  }
})
