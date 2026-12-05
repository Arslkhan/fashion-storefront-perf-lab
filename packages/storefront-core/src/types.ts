/** Wire format of the mock backend. The storefront-core package maps this to its own types. */

export interface Category {
  id: number
  name: string
  slug: string
  /** Full path, e.g. `/women/clothing/dresses`. */
  path: string
  parentId: number | null
  children: Category[]
}

export interface Brand {
  id: number
  name: string
  slug: string
}

export interface Colour {
  id: string
  name: string
  hex: string
}

export interface Variant {
  id: number
  sku: string
  size: string
  stock: number
}

export interface ProductImage {
  url: string
  alt: string
  width: number
  height: number
}

export interface Price {
  /** Amounts in minor units (cents). */
  current: number
  original: number | null
  discountPercent: number | null
  currency: 'EUR'
}

export interface Product {
  id: number
  slug: string
  name: string
  description: string
  brand: Brand
  /** Leaf category id; ancestors are derived through the category tree. */
  categoryId: number
  categoryPath: string
  colour: Colour
  price: Price
  variants: Variant[]
  images: ProductImage[]
  material: string
  rating: number
  createdAt: string
}

export type SortKey = 'recommended' | 'price-asc' | 'price-desc' | 'newest' | 'discount'

export interface ProductQuery {
  categoryPath?: string
  brands?: string[]
  sizes?: string[]
  colours?: string[]
  priceMin?: number
  priceMax?: number
  sort?: SortKey
  page?: number
  perPage?: number
  search?: string
}

export interface FacetValue {
  value: string
  label: string
  count: number
  /** Only set for colour facets. */
  hex?: string
}

export interface Facets {
  brand: FacetValue[]
  size: FacetValue[]
  colour: FacetValue[]
  price: { min: number; max: number }
}

export interface Pagination {
  page: number
  perPage: number
  total: number
  totalPages: number
}

/** Sparse product for listing cards: no description, variants or secondary images. */
export type ProductSummary = Pick<
  Product,
  'id' | 'slug' | 'name' | 'brand' | 'categoryPath' | 'colour' | 'price'
> & { images: ProductImage[] }

export interface ProductListResponse<P = Product> {
  products: P[]
  pagination: Pagination
  facets: Facets
}

export interface BasketItem {
  id: string
  productId: number
  variantId: number
  quantity: number
  product: Pick<Product, 'id' | 'name' | 'slug' | 'brand' | 'colour' | 'price'> & {
    image: ProductImage | null
  }
  size: string
  lineTotal: number
}

export interface Basket {
  items: BasketItem[]
  itemCount: number
  subtotal: number
  currency: 'EUR'
}

export interface Wishlist {
  productIds: number[]
  products: Product[]
}

export type ProductListParams = ProductQuery
