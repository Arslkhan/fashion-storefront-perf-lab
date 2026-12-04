import { describe, expect, it } from 'vitest'
import {
  DEFAULT_FILTER_STATE,
  countActiveFilters,
  parseFilterState,
  serializeFilterState,
  toggleFacetValue,
} from '../src/filters'

describe('parseFilterState', () => {
  it('returns defaults for an empty query', () => {
    expect(parseFilterState({})).toEqual(DEFAULT_FILTER_STATE)
  })

  it('accepts comma lists and repeated params, de-duplicating', () => {
    const state = parseFilterState({ brand: 'a,b', colour: ['black', 'black,navy'], size: 'M' })
    expect(state.brands).toEqual(['a', 'b'])
    expect(state.colours).toEqual(['black', 'navy'])
    expect(state.sizes).toEqual(['M'])
  })

  it('falls back on invalid values', () => {
    const state = parseFilterState({ page: '-3', priceMin: 'abc', priceMax: '1.5', sort: 'hack' })
    expect(state).toMatchObject({ page: 1, sort: 'recommended' })
    expect(state.priceMin).toBeUndefined()
    expect(state.priceMax).toBeUndefined()
  })
})

describe('serializeFilterState', () => {
  it('omits defaults', () => {
    expect(serializeFilterState(DEFAULT_FILTER_STATE)).toEqual({})
  })

  it('round-trips with parseFilterState and sorts values for stable URLs', () => {
    const state = parseFilterState({ brand: 'b,a', sort: 'price-asc', page: '3', priceMax: '5000' })
    const query = serializeFilterState(state)
    expect(query).toEqual({ brand: 'a,b', sort: 'price-asc', page: '3', priceMax: '5000' })
    expect(parseFilterState(query)).toEqual({ ...state, brands: ['a', 'b'] })
  })
})

describe('toggleFacetValue', () => {
  it('adds and removes values and resets the page', () => {
    const start = { ...DEFAULT_FILTER_STATE, page: 4 }
    const added = toggleFacetValue(start, 'brands', 'a')
    expect(added).toMatchObject({ brands: ['a'], page: 1 })
    expect(toggleFacetValue(added, 'brands', 'a').brands).toEqual([])
  })
})

describe('countActiveFilters', () => {
  it('counts a price range as one filter', () => {
    const state = { ...DEFAULT_FILTER_STATE, brands: ['a', 'b'], priceMin: 1, priceMax: 2 }
    expect(countActiveFilters(state)).toBe(3)
  })
})
