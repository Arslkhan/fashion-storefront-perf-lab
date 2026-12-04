import type { Product } from '@shop/storefront-core'

export interface CardImage {
  src: string
  alt: string
  width: number
  height: number
}

export const toCardImage = (image: Product['images'][number]): CardImage => ({
  src: image.url,
  alt: image.alt,
  width: image.width,
  height: image.height,
})

/** Variant sizes of a product as picker options, in the order the API returns them. */
export const toSizeOptions = (product: Product) =>
  product.variants.map((v) => ({ value: String(v.id), label: v.size, available: v.stock > 0 }))
