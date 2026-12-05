import { describe, expect, it, vi } from 'vitest'
import { createRedisCache, type RedisLike } from '../src/redis-cache'

/** In-memory stand-in that follows ioredis semantics closely enough for the adapter. */
function fakeRedis() {
  const data = new Map<string, { value: string; ttl?: number }>()
  const client: RedisLike & { data: typeof data; fail: boolean } = {
    data,
    fail: false,
    async get(key) {
      if (client.fail) throw new Error('down')
      return data.get(key)?.value ?? null
    },
    async set(key: string, value: string, mode?: 'EX', seconds?: number) {
      if (client.fail) throw new Error('down')
      data.set(key, { value, ttl: mode === 'EX' ? seconds : undefined })
      return 'OK'
    },
    async del(...keys) {
      if (client.fail) throw new Error('down')
      keys.forEach((key) => data.delete(key))
      return keys.length
    },
    async scan(_cursor, _m, pattern) {
      if (client.fail) throw new Error('down')
      const prefix = pattern.slice(0, -1)
      return ['0', [...data.keys()].filter((key) => key.startsWith(prefix))]
    },
  }
  return client
}

describe('createRedisCache', () => {
  it('round-trips JSON values under the prefix', async () => {
    const redis = fakeRedis()
    const cache = createRedisCache(redis, { prefix: 'shop:' })
    await cache.set('a', { n: 1 })
    expect(await cache.get('a')).toEqual({ n: 1 })
    expect(redis.data.has('shop:a')).toBe(true)
    expect(await cache.get('missing')).toBeUndefined()
  })

  it('uses EX with a rounded-up TTL, and none without one', async () => {
    const redis = fakeRedis()
    const cache = createRedisCache(redis)
    await cache.set('ttl', 1, 2.2)
    await cache.set('forever', 1)
    expect(redis.data.get('sf:ttl')?.ttl).toBe(3)
    expect(redis.data.get('sf:forever')?.ttl).toBeUndefined()
  })

  it('del removes one key; clear removes only its own prefix', async () => {
    const redis = fakeRedis()
    const cache = createRedisCache(redis)
    await redis.set('other:x', '1')
    await cache.set('a', 1)
    await cache.set('b', 2)
    await cache.del('a')
    expect(await cache.get('a')).toBeUndefined()
    await cache.clear()
    expect(await cache.get('b')).toBeUndefined()
    expect(redis.data.has('other:x')).toBe(true)
  })

  it('treats Redis failures as misses and reports them', async () => {
    const redis = fakeRedis()
    const onError = vi.fn()
    const cache = createRedisCache(redis, { onError })
    redis.fail = true
    expect(await cache.get('a')).toBeUndefined()
    await expect(cache.set('a', 1)).resolves.toBeUndefined()
    await cache.del('a')
    await cache.clear()
    expect(onError.mock.calls.map((c) => c[1])).toEqual(['get', 'set', 'del', 'clear'])
  })
})
