import { describe, expect, it, vi } from 'vitest'
import { createOtelTelemetry, noopTelemetry, type OtelApiLike } from '../src/telemetry'

function fakeOtel() {
  const span = {
    setAttributes: vi.fn(),
    recordException: vi.fn(),
    setStatus: vi.fn(),
    end: vi.fn(),
  }
  const api: OtelApiLike = {
    trace: { getTracer: () => ({ startActiveSpan: (_name, fn) => fn(span) }) },
    SpanStatusCode: { ERROR: 2 },
  }
  return { api, span }
}

describe('telemetry', () => {
  it('noop just runs the function', async () => {
    expect(await noopTelemetry.span('x', {}, async () => 42)).toBe(42)
  })

  it('records attributes and ends the span on success', async () => {
    const { api, span } = fakeOtel()
    const result = await createOtelTelemetry(api, 't').span(
      'rpc.getBrands',
      { 'rpc.method': 'getBrands' },
      async () => 'ok',
    )
    expect(result).toBe('ok')
    expect(span.setAttributes).toHaveBeenCalledWith({ 'rpc.method': 'getBrands' })
    expect(span.end).toHaveBeenCalledOnce()
    expect(span.recordException).not.toHaveBeenCalled()
  })

  it('records the error, marks the span failed and rethrows', async () => {
    const { api, span } = fakeOtel()
    const boom = new Error('boom')
    await expect(
      createOtelTelemetry(api, 't').span('x', {}, async () => Promise.reject(boom)),
    ).rejects.toBe(boom)
    expect(span.recordException).toHaveBeenCalledWith(boom)
    expect(span.setStatus).toHaveBeenCalledWith({ code: 2, message: 'boom' })
    expect(span.end).toHaveBeenCalledOnce()
  })
})
