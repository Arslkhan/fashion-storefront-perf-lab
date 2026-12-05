import {
  CommerceApiError,
  createCommerceClient,
  createMemoryCache,
  createOtelTelemetry,
  createRedisCache,
  noopTelemetry,
  type CacheStore,
  type OtelApiLike,
  type RedisLike,
  type RpcContext,
  type Telemetry,
} from '@shop/storefront-core'
import { createError, type H3Event } from 'h3'
import { useRuntimeConfig } from 'nitropack/runtime'

/**
 * Optional peer packages are loaded by a computed specifier so bundlers do not try to resolve them
 * and the app builds without them.
 */
const optionalImport = <T>(name: string) => import(/* @vite-ignore */ name) as Promise<T>

let cache: Promise<CacheStore> | undefined

/** One cache per server process, shared by all requests. Redis when configured, else memory. */
function getCache(config: StorefrontCacheConfig): Promise<CacheStore> {
  return (cache ??= createCache(config))
}

type StorefrontCacheConfig = ReturnType<typeof useRuntimeConfig>['storefront']['cache']

async function createCache({ maxEntries, redis }: StorefrontCacheConfig): Promise<CacheStore> {
  if (!redis.url) return createMemoryCache({ maxEntries })
  try {
    const { default: Redis } = await optionalImport<{
      default: new (
        url: string,
        options: object,
      ) => RedisLike & { on(event: string, cb: (e: unknown) => void): void }
    }>('ioredis')
    const client = new Redis(redis.url, { maxRetriesPerRequest: 1, enableOfflineQueue: false })
    client.on('error', (error) => console.warn('[storefront] redis error:', error))
    return createRedisCache(client, {
      prefix: redis.prefix,
      onError: (error, operation) => console.warn(`[storefront] redis ${operation} failed:`, error),
    })
  } catch (error) {
    console.warn('[storefront] Redis cache unavailable, using in-memory cache:', error)
    return createMemoryCache({ maxEntries })
  }
}

let telemetry: Promise<Telemetry> | undefined

/** No-op unless `storefront.telemetry.enabled` and `@opentelemetry/api` is installed. */
export function getTelemetry(enabled: boolean): Promise<Telemetry> {
  if (!enabled) return Promise.resolve(noopTelemetry)
  return (telemetry ??= optionalImport<OtelApiLike>('@opentelemetry/api')
    .then((api) => createOtelTelemetry(api, '@shop/storefront-nuxt'))
    .catch((error) => {
      console.warn('[storefront] telemetry enabled but @opentelemetry/api is missing:', error)
      return noopTelemetry
    }))
}

export async function createRpcContext(event: H3Event): Promise<RpcContext> {
  const { api, cache: cacheConfig } = useRuntimeConfig(event).storefront
  const sessionId = event.context.storefrontSession
  if (!sessionId) {
    throw createError({ statusCode: 400, statusMessage: 'No storefront session' })
  }
  return {
    client: createCommerceClient({
      baseUrl: api.baseUrl,
      sessionId,
      timeoutMs: api.timeoutMs,
      headers: api.headers,
    }),
    cache: await getCache(cacheConfig),
    sessionId,
    cacheTtl: cacheConfig.enabled ? cacheConfig.ttl : 0,
  }
}

/** Maps upstream failures to HTTP errors without leaking internals. */
export function toHttpError(error: unknown) {
  if (error instanceof CommerceApiError) {
    return createError({ statusCode: error.status, statusMessage: error.message })
  }
  return createError({ statusCode: 500, statusMessage: 'Internal RPC error' })
}
