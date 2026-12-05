import { defineConfig } from 'vitest/config'

// Pure helpers under app/perf are tested without booting Nuxt.
export default defineConfig({ test: { include: ['test/**/*.test.ts'] } })
