import { z } from 'zod'
import { DEFAULT_PER_PAGE, MAX_PER_PAGE } from './catalog'
import { MAX_ITEM_QUANTITY } from './store'

/** Accepts `a,b` or repeated `?k=a&k=b` and yields a string array. */
const list = z
  .union([z.string(), z.array(z.string())])
  .transform((v) => (Array.isArray(v) ? v : v.split(',')).map((s) => s.trim()).filter(Boolean))

export const productQuerySchema = z.object({
  category: z.string().startsWith('/').optional(),
  brand: list.optional(),
  size: list.optional(),
  colour: list.optional(),
  priceMin: z.coerce.number().int().min(0).optional(),
  priceMax: z.coerce.number().int().min(0).optional(),
  sort: z.enum(['recommended', 'price-asc', 'price-desc', 'newest', 'discount']).optional(),
  page: z.coerce.number().int().min(1).default(1),
  perPage: z.coerce.number().int().min(1).max(MAX_PER_PAGE).default(DEFAULT_PER_PAGE),
  q: z.string().trim().min(1).optional(),
  fields: z.enum(['full', 'card']).default('full'),
})

export const idParam = z.object({ id: z.coerce.number().int().positive() })
export const itemIdParam = z.object({ itemId: z.string().min(1) })
export const productIdParam = z.object({ productId: z.coerce.number().int().positive() })

export const addBasketItemBody = z.object({
  variantId: z.number().int().positive(),
  quantity: z.number().int().min(1).max(MAX_ITEM_QUANTITY).default(1),
})
export const updateBasketItemBody = z.object({
  quantity: z.number().int().min(1).max(MAX_ITEM_QUANTITY),
})
export const wishlistBody = z.object({ productId: z.number().int().positive() })
