import { describe, expect, it } from 'vitest'
import { generateProducts } from '../src/seed/generate'
import { buildTaxonomy } from '../src/seed/taxonomy'

describe('generateProducts', () => {
  const products = generateProducts()

  it('creates 2,000 products by default', () => {
    expect(products).toHaveLength(2000)
  })

  it('is deterministic for a given seed', () => {
    expect(generateProducts(50, 1)).toEqual(generateProducts(50, 1))
    expect(generateProducts(50, 1)).not.toEqual(generateProducts(50, 2))
  })

  it('has unique product, variant and slug identifiers', () => {
    const variantIds = products.flatMap((p) => p.variants.map((v) => v.id))
    expect(new Set(products.map((p) => p.id)).size).toBe(products.length)
    expect(new Set(products.map((p) => p.slug)).size).toBe(products.length)
    expect(new Set(variantIds).size).toBe(variantIds.length)
  })

  it('keeps every product buyable and priced consistently', () => {
    for (const p of products) {
      expect(p.variants.some((v) => v.stock > 0)).toBe(true)
      expect(p.price.current).toBeGreaterThan(0)
      if (p.price.original) expect(p.price.original).toBeGreaterThan(p.price.current)
      expect(p.images.length).toBeGreaterThanOrEqual(3)
    }
  })

  it('only references categories that exist', () => {
    const leaves = new Set(buildTaxonomy().leaves.map((l) => l.categoryId))
    expect(products.every((p) => leaves.has(p.categoryId))).toBe(true)
  })
})
