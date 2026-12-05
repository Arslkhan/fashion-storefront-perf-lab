import { normalizePerfMode } from '~/perf/mode'

/** The active performance mode, fixed per deployment (`PERF_MODE` / `NUXT_PUBLIC_PERF_MODE`). */
export function usePerfMode() {
  const mode = normalizePerfMode(useRuntimeConfig().public.perfMode)
  return { mode, isBaseline: mode === 'baseline' }
}
