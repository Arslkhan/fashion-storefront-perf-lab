import { cached, type CacheStore } from './cache'
import type { CommerceClient } from './client'
import type { Facets, ProductListParams } from './types'

/** Everything an RPC method may use. Built per request on the server. */
export interface RpcContext {
  client: CommerceClient
  cache: CacheStore
  sessionId: string
  /** TTL in seconds for read-only catalog calls; 0 disables caching. */
  cacheTtl: number
}

export type RpcMethod<P, R> = (params: P, ctx: RpcContext) => Promise<R>

const key = (method: string, params: unknown) => `rpc:${method}:${JSON.stringify(params ?? null)}`

/** Cached read for catalog data (shared across sessions). */
const catalog =
  <P, R>(name: string, load: (params: P, ctx: RpcContext) => Promise<R>): RpcMethod<P, R> =>
  (params, ctx) =>
    cached(ctx.cache, key(name, params), ctx.cacheTtl, () => load(params, ctx))

/**
 * All RPC methods. They run on the server only; the browser reaches them through
 * `POST /api/rpc/:method`, and SSR calls them in-process. Basket and wishlist are
 * per-session and are never cached.
 */
export const rpcMethods = {
  getCategoryTree: catalog('getCategoryTree', (_: void, { client }) => client.getCategoryTree()),
  getCategoryByPath: catalog('getCategoryByPath', (p: { path: string }, { client }) =>
    client.getCategoryByPath(p.path),
  ),
  getBrands: catalog('getBrands', (_: void, { client }) => client.getBrands()),

  getProducts: catalog('getProducts', (p: ProductListParams, { client }) => client.getProducts(p)),
  /** Listing cards only (sparse fieldsets), the lean alternative to `getProducts`. */
  getProductSummaries: catalog('getProductSummaries', (p: ProductListParams, { client }) =>
    client.getProductSummaries(p),
  ),
  getProductById: catalog('getProductById', (p: { id: number }, { client }) =>
    client.getProductById(p.id),
  ),
  getRecommendations: catalog('getRecommendations', (p: { id: number }, { client }) =>
    client.getRecommendations(p.id),
  ),
  /** Facets only: a one-item page keeps the payload small. */
  getFacets: catalog(
    'getFacets',
    async (p: Omit<ProductListParams, 'page' | 'perPage'>, { client }): Promise<Facets> =>
      (await client.getProducts({ ...p, page: 1, perPage: 1 })).facets,
  ),

  getBasket: (_: void, { client }: RpcContext) => client.getBasket(),
  addItemToBasket: (p: { variantId: number; quantity?: number }, { client }: RpcContext) =>
    client.addItemToBasket(p.variantId, p.quantity ?? 1),
  updateBasketItem: (p: { itemId: string; quantity: number }, { client }: RpcContext) =>
    client.updateBasketItem(p.itemId, p.quantity),
  removeItemFromBasket: (p: { itemId: string }, { client }: RpcContext) =>
    client.removeItemFromBasket(p.itemId),
  clearBasket: (_: void, { client }: RpcContext) => client.clearBasket(),

  getWishlist: (_: void, { client }: RpcContext) => client.getWishlist(),
  addItemToWishlist: (p: { productId: number }, { client }: RpcContext) =>
    client.addItemToWishlist(p.productId),
  removeItemFromWishlist: (p: { productId: number }, { client }: RpcContext) =>
    client.removeItemFromWishlist(p.productId),
} satisfies Record<string, RpcMethod<never, unknown>>

export type RpcMethods = typeof rpcMethods
export type RpcMethodName = keyof RpcMethods
export type RpcMethodParameters<N extends RpcMethodName> = Parameters<RpcMethods[N]>[0]
export type RpcMethodReturnType<N extends RpcMethodName> = Awaited<ReturnType<RpcMethods[N]>>

export const isRpcMethodName = (name: string): name is RpcMethodName =>
  Object.hasOwn(rpcMethods, name)
