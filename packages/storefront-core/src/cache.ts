/**
 * Minimal cache contract that maps 1:1 onto Redis (`GET`/`SET key value EX ttl`/`DEL`), so a
 * Redis-backed implementation can replace the in-memory default without touching callers.
 * Values are JSON-serialisable.
 */
export interface CacheStore {
  get<T>(key: string): Promise<T | undefined>
  set<T>(key: string, value: T, ttlSeconds?: number): Promise<void>
  del(key: string): Promise<void>
  clear(): Promise<void>
}

interface Entry {
  value: string
  expiresAt: number | null
}

export function createMemoryCache(
  options: { maxEntries?: number; now?: () => number } = {},
): CacheStore {
  const { maxEntries = 1000, now = Date.now } = options
  const store = new Map<string, Entry>()

  return {
    async get<T>(key: string) {
      const entry = store.get(key)
      if (!entry) return undefined
      if (entry.expiresAt !== null && entry.expiresAt <= now()) {
        store.delete(key)
        return undefined
      }
      // Refresh recency (Map keeps insertion order) so eviction drops the least recently used.
      store.delete(key)
      store.set(key, entry)
      return JSON.parse(entry.value) as T
    },
    async set<T>(key: string, value: T, ttlSeconds?: number) {
      store.delete(key)
      store.set(key, {
        value: JSON.stringify(value),
        expiresAt: ttlSeconds ? now() + ttlSeconds * 1000 : null,
      })
      while (store.size > maxEntries) {
        const oldest = store.keys().next().value
        if (oldest === undefined) break
        store.delete(oldest)
      }
    },
    async del(key) {
      store.delete(key)
    },
    async clear() {
      store.clear()
    },
  }
}

/** Read-through helper. Concurrent misses for one key share a single in-flight load. */
const inflight = new WeakMap<CacheStore, Map<string, Promise<unknown>>>()

export async function cached<T>(
  cache: CacheStore,
  key: string,
  ttlSeconds: number,
  load: () => Promise<T>,
): Promise<T> {
  if (ttlSeconds <= 0) return load()
  const hit = await cache.get<T>(key)
  if (hit !== undefined) return hit

  let pending = inflight.get(cache)
  if (!pending) inflight.set(cache, (pending = new Map()))
  const existing = pending.get(key)
  if (existing) return existing as Promise<T>

  const promise = load()
    .then(async (value) => {
      await cache.set(key, value, ttlSeconds)
      return value
    })
    .finally(() => pending.delete(key))
  pending.set(key, promise)
  return promise
}
