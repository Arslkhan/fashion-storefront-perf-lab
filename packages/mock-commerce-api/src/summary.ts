import type { Product, ProductSummary } from './types'

/** Sparse fieldset for listing cards. Keeps only what a grid renders. */
export function toSummary(product: Product): ProductSummary {
  const { id, slug, name, brand, categoryPath, colour, price, images } = product
  return { id, slug, name, brand, categoryPath, colour, price, images: images.slice(0, 1) }
}
