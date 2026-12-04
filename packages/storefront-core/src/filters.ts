import type { ProductListParams, SortKey } from './types'

/** Filter state as it lives in the URL on a listing page. */
export interface FilterState {
  brands: string[]
  sizes: string[]
  colours: string[]
  priceMin?: number
  priceMax?: number
  sort: SortKey
  page: number
}

export const SORT_KEYS: readonly SortKey[] = [
  'recommended',
  'price-asc',
  'price-desc',
  'newest',
  'discount',
]

export const DEFAULT_FILTER_STATE: FilterState = {
  brands: [],
  sizes: [],
  colours: [],
  sort: 'recommended',
  page: 1,
}

export type RawQuery = Record<string, string | string[] | null | undefined>

const first = (v: RawQuery[string]) => (Array.isArray(v) ? v[0] : (v ?? undefined))

const list = (v: RawQuery[string]): string[] => {
  const parts = Array.isArray(v) ? v : v ? [v] : []
  return [
    ...new Set(
      parts
        .flatMap((p) => (p ?? '').split(','))
        .map((s) => s.trim())
        .filter(Boolean),
    ),
  ]
}

const nonNegativeInt = (v: RawQuery[string]) => {
  const raw = first(v)
  if (raw === undefined || raw === '') return undefined
  const n = Number(raw)
  return Number.isInteger(n) && n >= 0 ? n : undefined
}

/** Reads a (possibly hostile) URL query into a valid state; invalid values fall back to defaults. */
export function parseFilterState(query: RawQuery): FilterState {
  const sort = first(query.sort) as SortKey | undefined
  const page = nonNegativeInt(query.page)
  return {
    brands: list(query.brand),
    sizes: list(query.size),
    colours: list(query.colour),
    priceMin: nonNegativeInt(query.priceMin),
    priceMax: nonNegativeInt(query.priceMax),
    sort: sort && SORT_KEYS.includes(sort) ? sort : DEFAULT_FILTER_STATE.sort,
    page: page && page >= 1 ? page : 1,
  }
}

/** Inverse of `parseFilterState`; defaults are omitted so URLs stay short and canonical. */
export function serializeFilterState(state: FilterState): Record<string, string> {
  const query: Record<string, string> = {}
  if (state.brands.length) query.brand = [...state.brands].sort().join(',')
  if (state.sizes.length) query.size = [...state.sizes].join(',')
  if (state.colours.length) query.colour = [...state.colours].sort().join(',')
  if (state.priceMin !== undefined) query.priceMin = String(state.priceMin)
  if (state.priceMax !== undefined) query.priceMax = String(state.priceMax)
  if (state.sort !== DEFAULT_FILTER_STATE.sort) query.sort = state.sort
  if (state.page > 1) query.page = String(state.page)
  return query
}

export function toProductListParams(
  state: FilterState,
  extra: { categoryPath?: string; perPage?: number } = {},
): ProductListParams {
  return {
    categoryPath: extra.categoryPath,
    brands: state.brands,
    sizes: state.sizes,
    colours: state.colours,
    priceMin: state.priceMin,
    priceMax: state.priceMax,
    sort: state.sort,
    page: state.page,
    perPage: extra.perPage,
  }
}

/** Toggles one value of a multi-select facet and resets pagination. */
export function toggleFacetValue(
  state: FilterState,
  facet: 'brands' | 'sizes' | 'colours',
  value: string,
): FilterState {
  const current = state[facet]
  const next = current.includes(value) ? current.filter((v) => v !== value) : [...current, value]
  return { ...state, [facet]: next, page: 1 }
}

export const countActiveFilters = (state: FilterState) =>
  state.brands.length +
  state.sizes.length +
  state.colours.length +
  (state.priceMin !== undefined || state.priceMax !== undefined ? 1 : 0)
