import { describe, expect, it } from 'vitest'
import { createCatalog } from '../src/catalog'
import { generateProducts } from '../src/seed/generate'
import { BRANDS, buildTaxonomy } from '../src/seed/taxonomy'

const catalog = createCatalog(generateProducts(), buildTaxonomy().tree, BRANDS)

describe('catalog.query', () => {
  it('paginates and reports totals', () => {
    const res = catalog.query({ perPage: 24 })
    expect(res.products).toHaveLength(24)
    expect(res.pagination).toMatchObject({ page: 1, perPage: 24, total: 2000, totalPages: 84 })
  })

  it('clamps out-of-range pages to the last page', () => {
    const res = catalog.query({ page: 9999, perPage: 24 })
    expect(res.pagination.page).toBe(res.pagination.totalPages)
    expect(res.products.length).toBeGreaterThan(0)
  })

  it('includes descendants when filtering by a parent category', () => {
    const women = catalog.query({ categoryPath: '/women', perPage: 100 })
    const dresses = catalog.query({ categoryPath: '/women/clothing/dresses', perPage: 100 })
    expect(women.pagination.total).toBeGreaterThan(dresses.pagination.total)
    expect(dresses.products.every((p) => p.categoryPath === '/women/clothing/dresses')).toBe(true)
  })

  it('does not match sibling paths that merely share a prefix', () => {
    const res = catalog.query({ categoryPath: '/women/clothing/dress', perPage: 100 })
    expect(res.pagination.total).toBe(0)
  })

  it('combines brand, colour and price filters', () => {
    const res = catalog.query({
      brands: ['northfield'],
      colours: ['black', 'navy'],
      priceMin: 3000,
      priceMax: 9000,
      perPage: 100,
    })
    expect(res.products.length).toBeGreaterThan(0)
    for (const p of res.products) {
      expect(p.brand.slug).toBe('northfield')
      expect(['black', 'navy']).toContain(p.colour.id)
      expect(p.price.current).toBeGreaterThanOrEqual(3000)
      expect(p.price.current).toBeLessThanOrEqual(9000)
    }
  })

  it('filters sizes by in-stock variants only', () => {
    const res = catalog.query({ sizes: ['M'], perPage: 100 })
    for (const p of res.products) {
      expect(p.variants.some((v) => v.size === 'M' && v.stock > 0)).toBe(true)
    }
  })

  it('sorts by price ascending and descending', () => {
    const asc = catalog
      .query({ sort: 'price-asc', perPage: 50 })
      .products.map((p) => p.price.current)
    const desc = catalog
      .query({ sort: 'price-desc', perPage: 50 })
      .products.map((p) => p.price.current)
    expect(asc).toEqual([...asc].sort((a, b) => a - b))
    expect(desc).toEqual([...desc].sort((a, b) => b - a))
  })
})

describe('facets', () => {
  it('computes each facet while ignoring its own filter (multi-select behaviour)', () => {
    const base = catalog.query({ perPage: 1 })
    const filtered = catalog.query({ brands: ['northfield'], perPage: 1 })
    // Other brands remain selectable and keep their counts when one brand is selected.
    expect(filtered.facets.brand.length).toBe(base.facets.brand.length)
    expect(filtered.facets.brand).toEqual(base.facets.brand)
    // Other facets narrow down to the selection.
    const colourTotal = filtered.facets.colour.reduce((sum, c) => sum + c.count, 0)
    expect(colourTotal).toBe(filtered.pagination.total)
  })

  it('reports the price range of the current result set', () => {
    const res = catalog.query({ categoryPath: '/women/shoes/boots', perPage: 100 })
    const prices = res.products.map((p) => p.price.current)
    expect(res.facets.price).toEqual({ min: Math.min(...prices), max: Math.max(...prices) })
  })

  it('returns an empty price range when nothing matches', () => {
    expect(catalog.query({ search: 'zzzzzz' }).facets.price).toEqual({ min: 0, max: 0 })
  })
})

describe('recommendations', () => {
  it('returns same-category products excluding the source', () => {
    const source = catalog.getProduct(1)!
    const recs = catalog.recommendations(1)
    expect(recs).toHaveLength(8)
    expect(recs.every((p) => p.id !== 1 && p.categoryId === source.categoryId)).toBe(true)
  })

  it('returns nothing for unknown products', () => {
    expect(catalog.recommendations(999999)).toEqual([])
  })
})
