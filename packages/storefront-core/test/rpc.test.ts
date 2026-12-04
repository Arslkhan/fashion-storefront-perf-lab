import { describe, expect, it, vi } from 'vitest'
import { createMemoryCache } from '../src/cache'
import type { CommerceClient } from '../src/client'
import { isRpcMethodName, rpcMethods, type RpcContext } from '../src/rpc'
import type { ProductListResponse } from '../src/types'

const listResponse = {
  products: [],
  pagination: { page: 1, perPage: 1, total: 0, totalPages: 1 },
  facets: { brand: [], size: [], colour: [], price: { min: 0, max: 0 } },
} satisfies ProductListResponse

const context = (client: Partial<CommerceClient>, cacheTtl = 60): RpcContext => ({
  client: client as CommerceClient,
  cache: createMemoryCache(),
  sessionId: 's',
  cacheTtl,
})

describe('rpcMethods', () => {
  it('caches catalog reads per parameter set', async () => {
    const getProducts = vi.fn(async () => listResponse)
    const ctx = context({ getProducts })
    await rpcMethods.getProducts({ page: 1 }, ctx)
    await rpcMethods.getProducts({ page: 1 }, ctx)
    await rpcMethods.getProducts({ page: 2 }, ctx)
    expect(getProducts).toHaveBeenCalledTimes(2)
  })

  it('does not cache when cacheTtl is 0', async () => {
    const getProducts = vi.fn(async () => listResponse)
    const ctx = context({ getProducts }, 0)
    await rpcMethods.getProducts({}, ctx)
    await rpcMethods.getProducts({}, ctx)
    expect(getProducts).toHaveBeenCalledTimes(2)
  })

  it('never caches session data', async () => {
    const getBasket = vi.fn(async () => ({
      items: [],
      itemCount: 0,
      subtotal: 0,
      currency: 'EUR' as const,
    }))
    const ctx = context({ getBasket })
    await rpcMethods.getBasket(undefined, ctx)
    await rpcMethods.getBasket(undefined, ctx)
    expect(getBasket).toHaveBeenCalledTimes(2)
  })

  it('getFacets requests a one-item page and returns only facets', async () => {
    const getProducts = vi.fn(async () => listResponse)
    const facets = await rpcMethods.getFacets({ categoryPath: '/women' }, context({ getProducts }))
    expect(getProducts).toHaveBeenCalledWith({ categoryPath: '/women', page: 1, perPage: 1 })
    expect(facets).toEqual(listResponse.facets)
  })

  it('defaults basket quantity to 1', async () => {
    const addItemToBasket = vi.fn()
    await rpcMethods.addItemToBasket({ variantId: 3 }, context({ addItemToBasket }))
    expect(addItemToBasket).toHaveBeenCalledWith(3, 1)
  })
})

describe('isRpcMethodName', () => {
  it('accepts known methods and rejects prototype keys and unknown names', () => {
    expect(isRpcMethodName('getProducts')).toBe(true)
    expect(isRpcMethodName('toString')).toBe(false)
    expect(isRpcMethodName('__proto__')).toBe(false)
    expect(isRpcMethodName('nope')).toBe(false)
  })
})
