import { describe, expect, it } from 'vitest'
import { delta, injectResults, median, pageOf, summarizeLighthouse } from '../src/report.mjs'

describe('report helpers', () => {
  it('median handles odd and even counts', () => {
    expect(median([3, 1, 2])).toBe(2)
    expect(median([4, 1, 3, 2])).toBe(2.5)
  })

  it('delta is a signed percentage and copes with zero baselines', () => {
    expect(delta(320, 80)).toBe('-75 %')
    expect(delta(0, 0)).toBe('no change')
    expect(delta(undefined, 1)).toBe('–')
  })

  it('maps URLs to page names', () => {
    expect(pageOf('http://localhost:3100/de')).toBe('home')
    expect(pageOf('http://localhost:3100/de/c/women')).toBe('plp')
    expect(pageOf('http://localhost:3100/de/p/x-1')).toBe('pdp')
  })

  it('summarizes Lighthouse reports by median', () => {
    const report = (lcp) => ({
      categories: { performance: { score: 0.9 } },
      audits: {
        'largest-contentful-paint': { numericValue: lcp },
        'cumulative-layout-shift': { numericValue: 0 },
        'total-blocking-time': { numericValue: 0 },
        'total-byte-weight': { numericValue: 1000 },
      },
    })
    expect(summarizeLighthouse([report(100), report(300), report(200)])).toMatchObject({
      lcp: 200,
      performance: 90,
      runs: 3,
    })
  })

  it('injects only between the markers', () => {
    const md = 'a\n<!-- results:start -->\nold\n<!-- results:end -->\nb'
    expect(injectResults(md, 'NEW')).toBe(
      'a\n<!-- results:start -->\n\nNEW\n\n<!-- results:end -->\nb',
    )
    expect(() => injectResults('no markers', 'x')).toThrow()
  })
})
