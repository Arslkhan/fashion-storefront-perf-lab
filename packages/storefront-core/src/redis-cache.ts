import type { CacheStore } from './cache'

/**
 * The subset of an ioredis-style client the adapter needs. Any client with these methods works
 * (ioredis directly; node-redis through a thin wrapper), and the core package stays free of a
 * Redis dependency.
 */
export interface RedisLike {
  get(key: string): Promise<string | null>
  set(key: string, value: string): Promise<unknown>
  set(key: string, value: string, mode: 'EX', seconds: number): Promise<unknown>
  del(...keys: string[]): Promise<unknown>
  scan(
    cursor: string,
    match: 'MATCH',
    pattern: string,
    count: 'COUNT',
    amount: number,
  ): Promise<[cursor: string, keys: string[]]>
}

export interface RedisCacheOptions {
  /** Prefix for every key, so `clear()` only touches this cache. */
  prefix?: string
  /**
   * Called when Redis fails. A cache outage must never break a page: reads then count as misses
   * and writes are dropped, so requests fall through to the commerce API.
   */
  onError?: (error: unknown, operation: 'get' | 'set' | 'del' | 'clear') => void
}

/** `CacheStore` on Redis: `GET`, `SET key value EX ttl`, `DEL`, and a prefix `SCAN` for `clear`. */
export function createRedisCache(client: RedisLike, options: RedisCacheOptions = {}): CacheStore {
  const { prefix = 'sf:', onError } = options
  const k = (key: string) => `${prefix}${key}`

  return {
    async get<T>(key: string) {
      try {
        const raw = await client.get(k(key))
        return raw === null ? undefined : (JSON.parse(raw) as T)
      } catch (error) {
        onError?.(error, 'get')
        return undefined
      }
    },
    async set<T>(key: string, value: T, ttlSeconds?: number) {
      try {
        const raw = JSON.stringify(value)
        if (ttlSeconds && ttlSeconds > 0) await client.set(k(key), raw, 'EX', Math.ceil(ttlSeconds))
        else await client.set(k(key), raw)
      } catch (error) {
        onError?.(error, 'set')
      }
    },
    async del(key) {
      try {
        await client.del(k(key))
      } catch (error) {
        onError?.(error, 'del')
      }
    },
    async clear() {
      try {
        let cursor = '0'
        do {
          const [next, keys] = await client.scan(cursor, 'MATCH', `${prefix}*`, 'COUNT', 200)
          if (keys.length) await client.del(...keys)
          cursor = next
        } while (cursor !== '0')
      } catch (error) {
        onError?.(error, 'clear')
      }
    },
  }
}
