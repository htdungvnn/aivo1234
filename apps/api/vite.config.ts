import { cloudflare } from '@cloudflare/vite-plugin'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [cloudflare()],
  server: {
    host: '127.0.0.1',
    port: Number(process.env.AIVO_API_PORT ?? 8787),
    strictPort: true,
    // Another Vite dev server (web/mobile) can coexist during `turbo run dev`.
    bypassLock: true,
  },
  build: {
    minify: true
  }
})
