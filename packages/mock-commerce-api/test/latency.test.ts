import { describe, expect, it } from 'vitest'
import { resolveLatency } from '../src/latency'

const config = { baseMs: 50, jitterMs: 30 }

describe('resolveLatency', () => {
  it('adds jitter on top of the base delay', () => {
    expect(resolveLatency(config, undefined, () => 0)).toBe(50)
    expect(resolveLatency(config, undefined, () => 1)).toBe(80)
  })

  it('lets a header override the config, capped at 5s', () => {
    expect(resolveLatency(config, '300')).toBe(300)
    expect(resolveLatency(config, '999999')).toBe(5000)
    expect(resolveLatency(config, '0')).toBe(0)
  })

  it('falls back to the base delay for invalid headers', () => {
    expect(resolveLatency(config, 'abc')).toBe(50)
    expect(resolveLatency(config, '-5')).toBe(50)
  })
})
