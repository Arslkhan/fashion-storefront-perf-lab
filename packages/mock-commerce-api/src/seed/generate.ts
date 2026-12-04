import { Faker, en } from '@faker-js/faker'
import type { Product, Variant } from '../types'
import { BRANDS, COLOURS, SIZES, buildTaxonomy } from './taxonomy'

/** Fixed reference date so generated data never depends on the wall clock. */
const REFERENCE_DATE = new Date('2026-06-01T00:00:00.000Z')

const ADJECTIVES = [
  'Relaxed',
  'Classic',
  'Essential',
  'Oversized',
  'Slim',
  'Cropped',
  'Structured',
  'Soft',
  'Everyday',
  'Heritage',
  'Modern',
  'Washed',
  'Tailored',
  'Lightweight',
  'Quilted',
  'Ribbed',
]

export const DEFAULT_SEED = 20260601
export const DEFAULT_PRODUCT_COUNT = 2000

const slugify = (value: string) =>
  value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')

/** Rounds to a ".99" style price in cents. */
const toRetailPrice = (cents: number) => Math.max(99, Math.round(cents / 100) * 100 - 1)

export function generateProducts(count = DEFAULT_PRODUCT_COUNT, seed = DEFAULT_SEED): Product[] {
  const faker = new Faker({ locale: en })
  faker.seed(seed)

  const { leaves } = buildTaxonomy()
  const weighted = leaves.flatMap((leaf) => Array.from({ length: leaf.weight }, () => leaf))
  const products: Product[] = []
  let variantId = 1

  for (let id = 1; id <= count; id++) {
    const leaf = faker.helpers.arrayElement(weighted)
    const brand = faker.helpers.arrayElement(BRANDS)
    const colour = faker.helpers.arrayElement(COLOURS)
    const name = `${faker.helpers.arrayElement(ADJECTIVES)} ${faker.helpers.arrayElement(leaf.nouns)}`

    const current = toRetailPrice(faker.number.int({ min: leaf.price[0], max: leaf.price[1] }))
    const onSale = faker.number.int({ min: 1, max: 100 }) <= 30
    const discountPercent = onSale ? faker.helpers.arrayElement([10, 15, 20, 30, 40, 50]) : null
    const original = discountPercent ? toRetailPrice(current / (1 - discountPercent / 100)) : null

    const variants: Variant[] = SIZES[leaf.sizeKind].map((size) => ({
      id: variantId++,
      sku: `SKU-${id}-${size.replace(/\s+/g, '')}`,
      size,
      stock: faker.number.int({ min: 0, max: 12 }),
    }))
    if (variants.every((v) => v.stock === 0) && variants[0]) variants[0].stock = 3

    const imageCount = faker.number.int({ min: 3, max: 5 })
    const images = Array.from({ length: imageCount }, (_, n) => ({
      url: `/api/images/${colour.id}/${id}-${n}.svg`,
      alt: `${name} in ${colour.name}, view ${n + 1}`,
      width: 800,
      height: 1000,
    }))

    products.push({
      id,
      slug: `${slugify(`${brand.name} ${name} ${colour.name}`)}-${id}`,
      name,
      description: faker.lorem.sentences({ min: 2, max: 3 }),
      brand,
      categoryId: leaf.categoryId,
      categoryPath: leaf.path,
      colour,
      price: { current, original, discountPercent, currency: 'EUR' },
      variants,
      images,
      material: faker.helpers.arrayElement(leaf.materials),
      rating: Math.round(faker.number.float({ min: 3, max: 5 }) * 10) / 10,
      createdAt: faker.date.recent({ days: 365, refDate: REFERENCE_DATE }).toISOString(),
    })
  }
  return products
}
