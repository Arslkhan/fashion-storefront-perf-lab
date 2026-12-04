export interface LatencyConfig {
  /** Base delay in ms applied to every `/api` request. */
  baseMs: number
  /** Random extra delay in `[0, jitterMs]`. */
  jitterMs: number
}

const MAX_LATENCY_MS = 5000

const toMs = (value: unknown, fallback: number) => {
  const n = Number(value)
  return Number.isFinite(n) && n >= 0 ? Math.min(n, MAX_LATENCY_MS) : fallback
}

export function resolveLatency(
  config: LatencyConfig,
  headerValue: string | undefined,
  random: () => number = Math.random,
): number {
  if (headerValue !== undefined) return toMs(headerValue, config.baseMs)
  return Math.round(config.baseMs + random() * config.jitterMs)
}

export const sleep = (ms: number) =>
  ms > 0 ? new Promise<void>((resolve) => setTimeout(resolve, ms)) : Promise.resolve()
