import { CommerceApiError } from './errors'
import type {
  Basket,
  Brand,
  Category,
  Facets,
  Product,
  ProductListParams,
  ProductListResponse,
  ProductSummary,
  Wishlist,
} from './types'

export interface CommerceClientOptions {
  /** Base URL of the commerce API, e.g. `http://localhost:4000`. */
  baseUrl: string
  /** Sent as `x-session-id`; required for basket and wishlist calls. */
  sessionId?: string
  fetch?: typeof fetch
  /** Extra headers on every request, e.g. `x-mock-latency`. */
  headers?: Record<string, string>
  timeoutMs?: number
}

type Method = 'GET' | 'POST' | 'PATCH' | 'DELETE'

/** Serialises list params into the API's query string. Empty values are omitted. */
export function toProductSearchParams(params: ProductListParams): URLSearchParams {
  const search = new URLSearchParams()
  const set = (key: string, value: string | number | undefined) => {
    if (value !== undefined && value !== '') search.set(key, String(value))
  }
  set('category', params.categoryPath)
  if (params.brands?.length) set('brand', params.brands.join(','))
  if (params.sizes?.length) set('size', params.sizes.join(','))
  if (params.colours?.length) set('colour', params.colours.join(','))
  set('priceMin', params.priceMin)
  set('priceMax', params.priceMax)
  set('sort', params.sort)
  set('page', params.page)
  set('perPage', params.perPage)
  set('q', params.search)
  return search
}

export function createCommerceClient(options: CommerceClientOptions) {
  const base = options.baseUrl.replace(/\/$/, '')
  const doFetch = options.fetch ?? fetch

  async function request<T>(method: Method, path: string, body?: unknown): Promise<T> {
    const url = `${base}${path}`
    const headers: Record<string, string> = { accept: 'application/json', ...options.headers }
    if (options.sessionId) headers['x-session-id'] = options.sessionId
    if (body !== undefined) headers['content-type'] = 'application/json'

    let response: Response
    try {
      response = await doFetch(url, {
        method,
        headers,
        body: body === undefined ? undefined : JSON.stringify(body),
        signal: AbortSignal.timeout(options.timeoutMs ?? 10_000),
      })
    } catch (cause) {
      throw new CommerceApiError(
        502,
        `Commerce API unreachable: ${cause instanceof Error ? cause.message : String(cause)}`,
        url,
      )
    }

    if (!response.ok) {
      const detail = (await response.json().catch(() => null)) as {
        statusMessage?: string
        message?: string
      } | null
      throw new CommerceApiError(
        response.status,
        detail?.statusMessage ?? detail?.message ?? response.statusText,
        url,
      )
    }
    return (await response.json()) as T
  }

  const get = <T>(path: string) => request<T>('GET', path)

  return {
    getCategoryTree: () => get<Category[]>('/api/categories'),
    getCategoryByPath: (path: string) =>
      get<Category>(`/api/categories/by-path?path=${encodeURIComponent(path)}`),
    getBrands: () => get<Brand[]>('/api/brands'),

    getProducts: (params: ProductListParams = {}) => {
      const qs = toProductSearchParams(params).toString()
      return get<ProductListResponse>(`/api/products${qs ? `?${qs}` : ''}`)
    },
    /** Same listing with sparse fieldsets (`fields=card`): far smaller payloads for grids. */
    getProductSummaries: (params: ProductListParams = {}) => {
      const qs = toProductSearchParams(params)
      qs.set('fields', 'card')
      return get<ProductListResponse<ProductSummary>>(`/api/products?${qs.toString()}`)
    },
    getProductById: (id: number) => get<Product>(`/api/products/${id}`),
    getRecommendations: (id: number) => get<Product[]>(`/api/products/${id}/recommendations`),

    getBasket: () => get<Basket>('/api/basket'),
    addItemToBasket: (variantId: number, quantity = 1) =>
      request<Basket>('POST', '/api/basket/items', { variantId, quantity }),
    updateBasketItem: (itemId: string, quantity: number) =>
      request<Basket>('PATCH', `/api/basket/items/${encodeURIComponent(itemId)}`, { quantity }),
    removeItemFromBasket: (itemId: string) =>
      request<Basket>('DELETE', `/api/basket/items/${encodeURIComponent(itemId)}`),
    clearBasket: () => request<Basket>('DELETE', '/api/basket'),

    getWishlist: () => get<Wishlist>('/api/wishlist'),
    addItemToWishlist: (productId: number) =>
      request<Wishlist>('POST', '/api/wishlist/items', { productId }),
    removeItemFromWishlist: (productId: number) =>
      request<Wishlist>('DELETE', `/api/wishlist/items/${productId}`),
  }
}

export type CommerceClient = ReturnType<typeof createCommerceClient>
export type { Facets }
