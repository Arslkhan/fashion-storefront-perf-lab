import {
  CommerceApiError,
  createCommerceClient,
  createMemoryCache,
  type CacheStore,
  type RpcContext,
} from '@shop/storefront-core'
import { createError, type H3Event } from 'h3'
import { useRuntimeConfig } from 'nitropack/runtime'

let cache: CacheStore | undefined

/** One cache per server process, shared by all requests. */
function getCache(maxEntries: number): CacheStore {
  return (cache ??= createMemoryCache({ maxEntries }))
}

export function createRpcContext(event: H3Event): RpcContext {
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
    cache: getCache(cacheConfig.maxEntries),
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
