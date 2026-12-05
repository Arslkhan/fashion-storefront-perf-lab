import { describe, expect, it } from 'vitest'
import { generateProducts } from '../src/seed/generate'
import { toSummary } from '../src/summary'

describe('toSummary', () => {
  const product = generateProducts(5)[0]!
  const summary = toSummary(product)

  it('keeps what a product card renders', () => {
    expect(summary).toMatchObject({
      id: product.id,
      slug: product.slug,
      name: product.name,
      price: product.price,
      brand: product.brand,
    })
    expect(summary.images).toHaveLength(1)
    expect(summary.images[0]).toEqual(product.images[0])
  })

  it('drops heavy fields and is much smaller on the wire', () => {
    expect(summary).not.toHaveProperty('description')
    expect(summary).not.toHaveProperty('variants')
    expect(JSON.stringify(summary).length).toBeLessThan(JSON.stringify(product).length / 2)
  })
})
