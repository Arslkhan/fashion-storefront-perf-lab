import type { ProductSummary } from '@shop/storefront-core'
import { computeInsightsSync, computeInsightsYielding, type Insights } from '~/perf/insights'
import { yieldToMain } from '~/perf/scheduling'

/**
 * Runs the insights computation when filters change.
 * - baseline: synchronously, inside the input handler, so the next paint waits for it (bad INP).
 * - optimized: after yielding so the urgent UI update paints first, in short slices, and a newer
 *   change cancels the run in flight.
 */
export function usePlpInsights(products: Ref<readonly ProductSummary[]>) {
  const { isBaseline } = usePerfMode()
  const insights = ref<Insights>()
  let run = 0

  async function refresh() {
    const current = ++run
    if (isBaseline) {
      insights.value = computeInsightsSync(products.value)
      return
    }
    await yieldToMain()
    const result = await computeInsightsYielding(products.value, {
      isCancelled: () => current !== run,
    })
    if (result) insights.value = result
  }

  return { insights, refresh }
}
