import { describe, expect, it, vi } from 'vitest'
import type { ProductSummary } from '@shop/storefront-core'
import { computeInsightsSync, computeInsightsYielding } from '../app/perf/insights'
import { normalizePerfMode } from '../app/perf/mode'
import { debounce, yieldToMain } from '../app/perf/scheduling'

const product = (id: number, brand: string, cents: number): ProductSummary =>
  ({
    id,
    slug: `p-${id}`,
    name: `Product ${id}`,
    brand: { id: 1, slug: brand, name: brand },
    categoryPath: '/women',
    colour: 'navy',
    price: { current: cents, original: cents, discountPercent: 0, currency: 'EUR' },
    images: [],
  }) as unknown as ProductSummary

const products = [product(1, 'Alder', 5000), product(2, 'Birch', 7000), product(3, 'Alder', 9000)]

describe('normalizePerfMode', () => {
  it('accepts the two modes and falls back to optimized', () => {
    expect(normalizePerfMode('baseline')).toBe('baseline')
    expect(normalizePerfMode('optimized')).toBe('optimized')
    expect(normalizePerfMode('nonsense')).toBe('optimized')
    expect(normalizePerfMode(undefined)).toBe('optimized')
  })
})

describe('insights', () => {
  it('is deterministic and computes the average price', () => {
    const a = computeInsightsSync(products, 20)
    expect(a).toEqual(computeInsightsSync(products, 20))
    expect(a.averagePrice).toBe(7000)
  })

  it('yielding and sync variants agree', async () => {
    expect(await computeInsightsYielding(products, { passes: 200, sliceMs: 0 })).toEqual(
      computeInsightsSync(products, 200),
    )
  })

  it('yields between slices and can be cancelled', async () => {
    let cancelled = false
    const result = await computeInsightsYielding(products, {
      passes: 500,
      sliceMs: 0,
      isCancelled: () => cancelled,
    })
    expect(result).toBeDefined()
    cancelled = true
    expect(
      await computeInsightsYielding(products, {
        passes: 500,
        sliceMs: 0,
        isCancelled: () => cancelled,
      }),
    ).toBeUndefined()
  })
})

describe('scheduling', () => {
  it('yieldToMain falls back to a macrotask without scheduler.yield', async () => {
    const order: string[] = []
    const pending = yieldToMain().then(() => order.push('yielded'))
    order.push('sync')
    await pending
    expect(order).toEqual(['sync', 'yielded'])
  })

  it('yieldToMain prefers scheduler.yield', async () => {
    const yielded = vi.fn(() => Promise.resolve())
    vi.stubGlobal('scheduler', { yield: yielded })
    await yieldToMain()
    vi.unstubAllGlobals()
    expect(yielded).toHaveBeenCalledOnce()
  })

  it('debounce collapses bursts, reports pending and cancels', () => {
    vi.useFakeTimers()
    const fn = vi.fn()
    const d = debounce(fn, 100)
    d(1)
    d(2)
    expect(d.pending()).toBe(true)
    vi.advanceTimersByTime(100)
    expect(fn).toHaveBeenCalledExactlyOnceWith(2)
    d(3)
    d.cancel()
    vi.advanceTimersByTime(200)
    expect(fn).toHaveBeenCalledOnce()
    vi.useRealTimers()
  })
})
