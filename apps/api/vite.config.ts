import { cloudflare } from '@cloudflare/vite-plugin'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [cloudflare()],
  server: {
    host: 'localhost',
    port: Number(process.env.AIVO_API_PORT ?? 8787),
    strictPort: true,
    // Another Vite dev server (web/mobile) can coexist during `turbo run dev`.
    bypassLock: true,
  },
  build: {
    minify: true
  }
})
