import { addImportsDir, addServerHandler, createResolver, defineNuxtModule } from '@nuxt/kit'
import { defu } from 'defu'

export interface StorefrontRuntimeConfig {
  api: {
    /** Base URL of the commerce API (the mock backend in local development). */
    baseUrl: string
    timeoutMs: number
    /** Extra headers sent with every API request, e.g. `{ 'x-mock-latency': '300' }`. */
    headers: Record<string, string>
  }
  cache: {
    /** Server-side cache for read-only catalog RPC methods. */
    enabled: boolean
    /** TTL in seconds. */
    ttl: number
    maxEntries: number
    redis: {
      /** e.g. `redis://localhost:6379`. Empty keeps the in-memory cache. Needs `ioredis` installed. */
      url: string
      prefix: string
    }
  }
  telemetry: {
    /** Wraps RPC calls in OpenTelemetry spans. Needs `@opentelemetry/api` and a registered SDK. */
    enabled: boolean
  }
  session: {
    cookieName: string
    /** Seconds. */
    maxAge: number
  }
}

export type ModuleOptions = {
  [K in keyof StorefrontRuntimeConfig]?: Partial<StorefrontRuntimeConfig[K]>
}

declare module '@nuxt/schema' {
  interface RuntimeConfig {
    storefront: StorefrontRuntimeConfig
  }
}

export default defineNuxtModule<ModuleOptions>({
  meta: {
    name: '@shop/storefront-nuxt',
    // Runtime config lives under `runtimeConfig.storefront`, overridable with
    // NUXT_STOREFRONT_* environment variables.
    configKey: 'storefront',
    compatibility: { nuxt: '>=4.2.2' },
  },
  defaults: {},
  setup(options, nuxt) {
    const resolver = createResolver(import.meta.url)

    const defaults: StorefrontRuntimeConfig = {
      api: { baseUrl: 'http://localhost:4000', timeoutMs: 10_000, headers: {} },
      cache: { enabled: true, ttl: 30, maxEntries: 1000, redis: { url: '', prefix: 'sf:' } },
      telemetry: { enabled: false },
      session: { cookieName: 'sf_session', maxAge: 60 * 60 * 24 * 30 },
    }
    nuxt.options.runtimeConfig.storefront = defu(
      nuxt.options.runtimeConfig.storefront as ModuleOptions | undefined,
      options,
      defaults,
    ) as StorefrontRuntimeConfig

    // Composables are auto-imported and also reachable via `#storefront/composables`.
    addImportsDir(resolver.resolve('./runtime/composables'))
    nuxt.options.alias['#storefront/composables'] = resolver.resolve('./runtime/composables/index')

    addServerHandler({
      middleware: true,
      handler: resolver.resolve('./runtime/server/middleware/session'),
    })
    addServerHandler({
      route: '/api/rpc/:method',
      method: 'post',
      handler: resolver.resolve('./runtime/server/api/rpc/[method].post'),
    })
  },
})
