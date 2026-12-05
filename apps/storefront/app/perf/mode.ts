export const PERF_MODES = ['baseline', 'optimized'] as const
export type PerfMode = (typeof PERF_MODES)[number]

/** Unknown or missing values fall back to `optimized`, the production behaviour. */
export function normalizePerfMode(value: unknown): PerfMode {
  return PERF_MODES.includes(value as PerfMode) ? (value as PerfMode) : 'optimized'
}
