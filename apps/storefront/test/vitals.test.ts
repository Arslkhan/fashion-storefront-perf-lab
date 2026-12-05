import { describe, expect, it } from 'vitest'
import {
  pageTypeFromPath,
  parseVitalsReport,
  percentile75,
  summarizeVitals,
  type VitalsReport,
} from '../app/perf/vitals'

const report = (over: Partial<VitalsReport> = {}): VitalsReport => ({
  id: 'a',
  mode: 'baseline',
  pageType: 'plp',
  path: '/de/c/women',
  metrics: [{ name: 'LCP', value: 1200, rating: 'good' }],
  ...over,
})

describe('pageTypeFromPath', () => {
  it.each([
    ['/de', 'home'],
    ['/en', 'home'],
    ['/', 'home'],
    ['/de/c/women/dresses', 'plp'],
    ['/en/p/linen-shirt-12', 'pdp'],
    ['/de/basket', 'basket'],
    ['/en/wishlist', 'wishlist'],
    ['/perf', 'other'],
  ])('%s -> %s', (path, type) => expect(pageTypeFromPath(path)).toBe(type))
})

describe('parseVitalsReport', () => {
  it('accepts a well-formed report', () => {
    expect(parseVitalsReport(report())).toMatchObject({ id: 'a', mode: 'baseline' })
  })

  it.each([
    ['null', null],
    ['unknown mode', { ...report(), mode: 'turbo' }],
    ['unknown metric', { ...report(), metrics: [{ name: 'FID', value: 1, rating: 'good' }] }],
    ['negative value', { ...report(), metrics: [{ name: 'CLS', value: -1, rating: 'good' }] }],
    ['NaN value', { ...report(), metrics: [{ name: 'CLS', value: NaN, rating: 'good' }] }],
    ['missing id', { ...report(), id: '' }],
    ['too many metrics', { ...report(), metrics: Array(4).fill(report().metrics[0]) }],
  ])('rejects %s', (_, input) => expect(parseVitalsReport(input)).toBeUndefined())

  it('truncates long attribution strings', () => {
    const parsed = parseVitalsReport(
      report({
        metrics: [{ name: 'LCP', value: 1, rating: 'good', attribution: 'x'.repeat(500) }],
      }),
    )
    expect(parsed?.metrics[0]?.attribution).toHaveLength(200)
  })
})

describe('aggregation', () => {
  it('p75 uses nearest rank', () => {
    expect(percentile75([])).toBeUndefined()
    expect(percentile75([10])).toBe(10)
    expect(percentile75([40, 10, 30, 20])).toBe(30)
  })

  it('summarises per mode and page type', () => {
    const rows = summarizeVitals([
      report({ id: '1' }),
      report({ id: '2', metrics: [{ name: 'LCP', value: 3000, rating: 'poor' }] }),
      report({ id: '3', mode: 'optimized' }),
    ])
    expect(rows).toHaveLength(2)
    expect(rows.find((r) => r.mode === 'baseline')).toMatchObject({ samples: 2, lcp: 3000 })
    expect(rows.find((r) => r.mode === 'optimized')?.inp).toBeUndefined()
  })
})
