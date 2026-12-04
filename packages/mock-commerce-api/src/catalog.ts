import type {
  Brand,
  Category,
  FacetValue,
  Facets,
  Product,
  ProductListResponse,
  ProductQuery,
} from './types'

export const DEFAULT_PER_PAGE = 24
export const MAX_PER_PAGE = 100

const SIZE_ORDER = ['XS', 'S', 'M', 'L', 'XL']
const sizeRank = (size: string) => {
  const i = SIZE_ORDER.indexOf(size)
  return i >= 0 ? i : Number.isNaN(Number(size)) ? 99 : Number(size) + 100
}

type FacetName = 'brand' | 'size' | 'colour' | 'price'

const inCategory = (product: Product, path?: string) =>
  !path || product.categoryPath === path || product.categoryPath.startsWith(`${path}/`)

const hasInStockSize = (product: Product, sizes: string[]) =>
  product.variants.some((v) => v.stock > 0 && sizes.includes(v.size))

/** Applies every filter except the ones named in `skip` (used for facet counts). */
function matches(product: Product, q: ProductQuery, skip?: FacetName): boolean {
  if (!inCategory(product, q.categoryPath)) return false
  if (q.search) {
    const needle = q.search.toLowerCase()
    if (!`${product.brand.name} ${product.name}`.toLowerCase().includes(needle)) return false
  }
  if (skip !== 'brand' && q.brands?.length && !q.brands.includes(product.brand.slug)) return false
  if (skip !== 'colour' && q.colours?.length && !q.colours.includes(product.colour.id)) return false
  if (skip !== 'size' && q.sizes?.length && !hasInStockSize(product, q.sizes)) return false
  if (skip !== 'price') {
    if (q.priceMin !== undefined && product.price.current < q.priceMin) return false
    if (q.priceMax !== undefined && product.price.current > q.priceMax) return false
  }
  return true
}

const sorters: Record<NonNullable<ProductQuery['sort']>, (a: Product, b: Product) => number> = {
  recommended: (a, b) => b.rating - a.rating || a.id - b.id,
  'price-asc': (a, b) => a.price.current - b.price.current || a.id - b.id,
  'price-desc': (a, b) => b.price.current - a.price.current || a.id - b.id,
  newest: (a, b) => b.createdAt.localeCompare(a.createdAt) || a.id - b.id,
  discount: (a, b) =>
    (b.price.discountPercent ?? 0) - (a.price.discountPercent ?? 0) || a.id - b.id,
}

function countBy(
  products: Product[],
  keysOf: (p: Product) => { value: string; label: string; hex?: string }[],
): FacetValue[] {
  const map = new Map<string, FacetValue>()
  for (const product of products) {
    for (const key of keysOf(product)) {
      const existing = map.get(key.value)
      if (existing) existing.count++
      else map.set(key.value, { ...key, count: 1 })
    }
  }
  return [...map.values()]
}

export interface Catalog {
  products: readonly Product[]
  categoryTree: readonly Category[]
  brands: readonly Brand[]
  getProduct(id: number): Product | undefined
  getVariant(
    variantId: number,
  ): { product: Product; variant: Product['variants'][number] } | undefined
  getCategoryByPath(path: string): Category | undefined
  query(q: ProductQuery): ProductListResponse
  recommendations(productId: number, limit?: number): Product[]
}

export function createCatalog(
  products: Product[],
  categoryTree: Category[],
  brands: Brand[],
): Catalog {
  const byId = new Map(products.map((p) => [p.id, p]))
  const variantIndex = new Map(
    products.flatMap((p) => p.variants.map((v) => [v.id, { product: p, variant: v }] as const)),
  )
  const categoriesByPath = new Map<string, Category>()
  const walk = (cats: Category[]) =>
    cats.forEach((c) => {
      categoriesByPath.set(c.path, c)
      walk(c.children)
    })
  walk(categoryTree)

  function buildFacets(q: ProductQuery): Facets {
    const pool = (skip: FacetName) => products.filter((p) => matches(p, q, skip))

    const brand = countBy(pool('brand'), (p) => [
      { value: p.brand.slug, label: p.brand.name },
    ]).sort((a, b) => a.label.localeCompare(b.label))
    const colour = countBy(pool('colour'), (p) => [
      { value: p.colour.id, label: p.colour.name, hex: p.colour.hex },
    ]).sort((a, b) => a.label.localeCompare(b.label))
    const size = countBy(pool('size'), (p) =>
      p.variants.filter((v) => v.stock > 0).map((v) => ({ value: v.size, label: v.size })),
    ).sort((a, b) => sizeRank(a.value) - sizeRank(b.value))

    const prices = pool('price').map((p) => p.price.current)
    return {
      brand,
      colour,
      size,
      price: prices.length
        ? { min: Math.min(...prices), max: Math.max(...prices) }
        : { min: 0, max: 0 },
    }
  }

  return {
    products,
    categoryTree,
    brands,
    getProduct: (id) => byId.get(id),
    getVariant: (variantId) => variantIndex.get(variantId),
    getCategoryByPath: (path) => categoriesByPath.get(path),

    query(q) {
      const perPage = Math.min(Math.max(q.perPage ?? DEFAULT_PER_PAGE, 1), MAX_PER_PAGE)
      const sorted = products.filter((p) => matches(p, q)).sort(sorters[q.sort ?? 'recommended'])
      const total = sorted.length
      const totalPages = Math.max(1, Math.ceil(total / perPage))
      const page = Math.min(Math.max(q.page ?? 1, 1), totalPages)
      return {
        products: sorted.slice((page - 1) * perPage, page * perPage),
        pagination: { page, perPage, total, totalPages },
        facets: buildFacets(q),
      }
    },

    recommendations(productId, limit = 8) {
      const source = byId.get(productId)
      if (!source) return []
      const sibling = (p: Product) => p.id !== source.id && p.categoryId === source.categoryId
      return products
        .filter(sibling)
        .map((p) => ({
          p,
          score:
            (p.brand.id === source.brand.id ? 2 : 0) +
            (p.colour.id === source.colour.id ? 1 : 0) +
            p.rating / 10,
        }))
        .sort((a, b) => b.score - a.score || a.p.id - b.p.id)
        .slice(0, limit)
        .map((x) => x.p)
    },
  }
}
