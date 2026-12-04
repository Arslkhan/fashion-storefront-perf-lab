import { randomUUID } from 'node:crypto'
import { createCatalog, type Catalog } from './catalog'
import { generateProducts } from './seed/generate'
import { BRANDS, buildTaxonomy } from './seed/taxonomy'
import type { Basket, BasketItem, Wishlist } from './types'

export const MAX_ITEM_QUANTITY = 10

let catalog: Catalog | undefined

/** Lazily built once per process; generation is deterministic and takes a few ms. */
export function getCatalog(): Catalog {
  if (!catalog) {
    const { tree } = buildTaxonomy()
    catalog = createCatalog(generateProducts(), tree, BRANDS)
  }
  return catalog
}

export class StoreError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message)
  }
}

interface SessionState {
  basket: Map<string, { productId: number; variantId: number; quantity: number }>
  wishlist: Set<number>
}

const sessions = new Map<string, SessionState>()

function session(sessionId: string): SessionState {
  let state = sessions.get(sessionId)
  if (!state) {
    state = { basket: new Map(), wishlist: new Set() }
    sessions.set(sessionId, state)
  }
  return state
}

export function resetSessions() {
  sessions.clear()
}

export function readBasket(sessionId: string): Basket {
  const cat = getCatalog()
  const items: BasketItem[] = []
  for (const [id, line] of session(sessionId).basket) {
    const found = cat.getVariant(line.variantId)
    if (!found) continue
    const { product, variant } = found
    items.push({
      id,
      productId: product.id,
      variantId: variant.id,
      quantity: line.quantity,
      size: variant.size,
      lineTotal: product.price.current * line.quantity,
      product: {
        id: product.id,
        name: product.name,
        slug: product.slug,
        brand: product.brand,
        colour: product.colour,
        price: product.price,
        image: product.images[0] ?? null,
      },
    })
  }
  return {
    items,
    itemCount: items.reduce((sum, i) => sum + i.quantity, 0),
    subtotal: items.reduce((sum, i) => sum + i.lineTotal, 0),
    currency: 'EUR',
  }
}

export function addBasketItem(sessionId: string, variantId: number, quantity: number): Basket {
  const found = getCatalog().getVariant(variantId)
  if (!found) throw new StoreError(404, `Variant ${variantId} not found`)
  const { basket } = session(sessionId)
  const existing = [...basket.entries()].find(([, l]) => l.variantId === variantId)
  const nextQty = (existing?.[1].quantity ?? 0) + quantity
  if (nextQty > Math.min(found.variant.stock, MAX_ITEM_QUANTITY)) {
    throw new StoreError(409, `Only ${Math.min(found.variant.stock, MAX_ITEM_QUANTITY)} available`)
  }
  if (existing) existing[1].quantity = nextQty
  else basket.set(randomUUID(), { productId: found.product.id, variantId, quantity })
  return readBasket(sessionId)
}

export function updateBasketItem(sessionId: string, itemId: string, quantity: number): Basket {
  const { basket } = session(sessionId)
  const line = basket.get(itemId)
  if (!line) throw new StoreError(404, `Basket item ${itemId} not found`)
  const stock = getCatalog().getVariant(line.variantId)?.variant.stock ?? 0
  if (quantity > Math.min(stock, MAX_ITEM_QUANTITY)) {
    throw new StoreError(409, `Only ${Math.min(stock, MAX_ITEM_QUANTITY)} available`)
  }
  line.quantity = quantity
  return readBasket(sessionId)
}

export function removeBasketItem(sessionId: string, itemId: string): Basket {
  session(sessionId).basket.delete(itemId)
  return readBasket(sessionId)
}

export function clearBasket(sessionId: string): Basket {
  session(sessionId).basket.clear()
  return readBasket(sessionId)
}

export function readWishlist(sessionId: string): Wishlist {
  const cat = getCatalog()
  const productIds = [...session(sessionId).wishlist]
  return {
    productIds,
    products: productIds.flatMap((id) => cat.getProduct(id) ?? []),
  }
}

export function addWishlistItem(sessionId: string, productId: number): Wishlist {
  if (!getCatalog().getProduct(productId))
    throw new StoreError(404, `Product ${productId} not found`)
  session(sessionId).wishlist.add(productId)
  return readWishlist(sessionId)
}

export function removeWishlistItem(sessionId: string, productId: number): Wishlist {
  session(sessionId).wishlist.delete(productId)
  return readWishlist(sessionId)
}
