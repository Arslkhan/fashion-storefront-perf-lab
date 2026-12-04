import { describe, expect, it, vi } from 'vitest'
import { cached, createMemoryCache } from '../src/cache'

describe('createMemoryCache', () => {
  it('stores JSON values and returns copies', async () => {
    const cache = createMemoryCache()
    const value = { a: [1, 2] }
    await cache.set('k', value)
    const got = await cache.get<typeof value>('k')
    expect(got).toEqual(value)
    expect(got).not.toBe(value)
  })

  it('expires entries after the TTL', async () => {
    let now = 1_000
    const cache = createMemoryCache({ now: () => now })
    await cache.set('k', 1, 10)
    now += 9_999
    expect(await cache.get('k')).toBe(1)
    now += 2
    expect(await cache.get('k')).toBeUndefined()
  })

  it('evicts the least recently used entry beyond maxEntries', async () => {
    const cache = createMemoryCache({ maxEntries: 2 })
    await cache.set('a', 1)
    await cache.set('b', 2)
    await cache.get('a') // refresh a
    await cache.set('c', 3)
    expect(await cache.get('b')).toBeUndefined()
    expect(await cache.get('a')).toBe(1)
    expect(await cache.get('c')).toBe(3)
  })

  it('supports del and clear', async () => {
    const cache = createMemoryCache()
    await cache.set('a', 1)
    await cache.set('b', 2)
    await cache.del('a')
    expect(await cache.get('a')).toBeUndefined()
    await cache.clear()
    expect(await cache.get('b')).toBeUndefined()
  })
})

describe('cached', () => {
  it('loads once and serves later reads from the cache', async () => {
    const cache = createMemoryCache()
    const load = vi.fn(async () => 'v')
    expect(await cached(cache, 'k', 60, load)).toBe('v')
    expect(await cached(cache, 'k', 60, load)).toBe('v')
    expect(load).toHaveBeenCalledTimes(1)
  })

  it('shares one in-flight load between concurrent misses', async () => {
    const cache = createMemoryCache()
    const load = vi.fn(async () => {
      await new Promise((r) => setTimeout(r, 5))
      return 42
    })
    const results = await Promise.all([1, 2, 3].map(() => cached(cache, 'k', 60, load)))
    expect(results).toEqual([42, 42, 42])
    expect(load).toHaveBeenCalledTimes(1)
  })

  it('bypasses the cache when ttl is 0 and does not cache failures', async () => {
    const cache = createMemoryCache()
    const load = vi.fn(async () => 1)
    await cached(cache, 'k', 0, load)
    await cached(cache, 'k', 0, load)
    expect(load).toHaveBeenCalledTimes(2)

    const failing = vi.fn().mockRejectedValueOnce(new Error('boom')).mockResolvedValueOnce('ok')
    await expect(cached(cache, 'f', 60, failing)).rejects.toThrow('boom')
    expect(await cached(cache, 'f', 60, failing)).toBe('ok')
  })
})
