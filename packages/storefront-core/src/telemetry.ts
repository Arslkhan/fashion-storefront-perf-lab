/**
 * Tracing hook. Off by default: `noopTelemetry` runs the function and nothing else. The OpenTelemetry
 * adapter only works with an OpenTelemetry API package and SDK that the host application installs
 * and registers; this package depends on neither.
 */
export type SpanAttributes = Record<string, string | number | boolean>

export interface Telemetry {
  span<T>(name: string, attributes: SpanAttributes, fn: () => Promise<T>): Promise<T>
}

export const noopTelemetry: Telemetry = {
  span: (_name, _attributes, fn) => fn(),
}

/** The slice of `@opentelemetry/api` the adapter uses, typed structurally. */
export interface OtelApiLike {
  trace: {
    getTracer(name: string): {
      startActiveSpan<T>(name: string, fn: (span: OtelSpanLike) => T): T
    }
  }
  SpanStatusCode: { ERROR: number }
}

export interface OtelSpanLike {
  setAttributes(attributes: SpanAttributes): unknown
  recordException(error: unknown): unknown
  setStatus(status: { code: number; message?: string }): unknown
  end(): void
}

/** Wraps each call in an active span; errors are recorded and re-thrown unchanged. */
export function createOtelTelemetry(api: OtelApiLike, tracerName: string): Telemetry {
  const tracer = api.trace.getTracer(tracerName)
  return {
    span: (name, attributes, fn) =>
      tracer.startActiveSpan(name, async (span) => {
        span.setAttributes(attributes)
        try {
          return await fn()
        } catch (error) {
          span.recordException(error)
          span.setStatus({
            code: api.SpanStatusCode.ERROR,
            message: error instanceof Error ? error.message : String(error),
          })
          throw error
        } finally {
          span.end()
        }
      }),
  }
}
