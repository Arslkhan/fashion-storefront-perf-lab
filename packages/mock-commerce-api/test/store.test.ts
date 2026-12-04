import { beforeEach, describe, expect, it } from 'vitest'
import {
  StoreError,
  addBasketItem,
  addWishlistItem,
  clearBasket,
  getCatalog,
  readBasket,
  readWishlist,
  removeBasketItem,
  removeWishlistItem,
  resetSessions,
  updateBasketItem,
} from '../src/store'

const inStock = () => {
  const product = getCatalog().products.find((p) => p.variants.some((v) => v.stock >= 3))!
  return { product, variant: product.variants.find((v) => v.stock >= 3)! }
}

beforeEach(resetSessions)

describe('basket', () => {
  it('adds, merges and totals lines', () => {
    const { product, variant } = inStock()
    addBasketItem('s1', variant.id, 1)
    const basket = addBasketItem('s1', variant.id, 2)
    expect(basket.items).toHaveLength(1)
    expect(basket.itemCount).toBe(3)
    expect(basket.subtotal).toBe(product.price.current * 3)
  })

  it('rejects unknown variants and quantities above stock', () => {
    const { variant } = inStock()
    expect(() => addBasketItem('s1', 99999999, 1)).toThrow(StoreError)
    expect(() => addBasketItem('s1', variant.id, variant.stock + 1)).toThrow(/available/)
  })

  it('updates, removes and clears', () => {
    const { variant } = inStock()
    const id = addBasketItem('s1', variant.id, 1).items[0]!.id
    expect(updateBasketItem('s1', id, 2).itemCount).toBe(2)
    expect(removeBasketItem('s1', id).items).toHaveLength(0)
    addBasketItem('s1', variant.id, 1)
    expect(clearBasket('s1').itemCount).toBe(0)
  })

  it('keeps sessions isolated', () => {
    const { variant } = inStock()
    addBasketItem('a', variant.id, 1)
    expect(readBasket('b').items).toHaveLength(0)
  })
})

describe('wishlist', () => {
  it('adds idempotently and removes', () => {
    addWishlistItem('s1', 5)
    expect(addWishlistItem('s1', 5).productIds).toEqual([5])
    expect(readWishlist('s1').products[0]?.id).toBe(5)
    expect(removeWishlistItem('s1', 5).productIds).toEqual([])
  })

  it('rejects unknown products', () => {
    expect(() => addWishlistItem('s1', 999999)).toThrow(StoreError)
  })
})
