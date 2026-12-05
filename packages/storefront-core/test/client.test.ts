import { describe, expect, it, vi } from 'vitest'
import { createCommerceClient, toProductSearchParams } from '../src/client'
import { CommerceApiError } from '../src/errors'

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } })

describe('toProductSearchParams', () => {
  it('serialises lists as comma separated and skips empty values', () => {
    const qs = toProductSearchParams({
      categoryPath: '/women',
      brands: ['a', 'b'],
      sizes: [],
      priceMin: 0,
      sort: 'price-asc',
      page: 2,
    })
    expect(qs.toString()).toBe('category=%2Fwomen&brand=a%2Cb&priceMin=0&sort=price-asc&page=2')
  })
})

describe('getProductSummaries', () => {
  it('requests the sparse card fieldset', async () => {
    const fetchMock = vi.fn(async () => json({ products: [] }))
    const client = createCommerceClient({
      baseUrl: 'http://api.test',
      fetch: fetchMock as unknown as typeof fetch,
    })
    await client.getProductSummaries({ categoryPath: '/women', page: 2 })
    expect((fetchMock.mock.calls[0] as unknown as [string])[0]).toBe(
      'http://api.test/api/products?category=%2Fwomen&page=2&fields=card',
    )
  })
})

describe('createCommerceClient', () => {
  it('sends the session header and JSON bodies', async () => {
    const fetchMock = vi.fn(async () => json({ items: [] }))
    const client = createCommerceClient({
      baseUrl: 'http://api.test/',
      sessionId: 's1',
      fetch: fetchMock as unknown as typeof fetch,
    })
    await client.addItemToBasket(7, 2)
    const [url, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit]
    expect(url).toBe('http://api.test/api/basket/items')
    expect(init.method).toBe('POST')
    expect(init.body).toBe('{"variantId":7,"quantity":2}')
    expect(init.headers).toMatchObject({ 'x-session-id': 's1', 'content-type': 'application/json' })
  })

  it('maps API errors to CommerceApiError with the server message', async () => {
    const client = createCommerceClient({
      baseUrl: 'http://api.test',
      fetch: (async () => json({ statusMessage: 'Product 9 not found' }, 404)) as typeof fetch,
    })
    await expect(client.getProductById(9)).rejects.toMatchObject({
      name: 'CommerceApiError',
      status: 404,
      message: 'Product 9 not found',
    })
  })

  it('reports network failures as 502', async () => {
    const client = createCommerceClient({
      baseUrl: 'http://api.test',
      fetch: (async () => {
        throw new Error('ECONNREFUSED')
      }) as typeof fetch,
    })
    const error = await client.getBrands().catch((e: unknown) => e)
    expect(error).toBeInstanceOf(CommerceApiError)
    expect((error as CommerceApiError).status).toBe(502)
  })
})
