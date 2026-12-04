import { fileURLToPath } from 'node:url'
import { defineNitroConfig } from 'nitropack/config'

export default defineNitroConfig({
  srcDir: 'server',
  compatibilityDate: '2025-07-15',
  alias: { '#src': fileURLToPath(new URL('./src', import.meta.url)) },
  // Overridable via NITRO_LATENCY_MS and NITRO_LATENCY_JITTER_MS, or per request via `x-mock-latency`.
  runtimeConfig: { latencyMs: 50, latencyJitterMs: 30 },
  routeRules: { '/api/**': { cors: true } },
})
