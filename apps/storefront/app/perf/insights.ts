import type { ProductSummary } from '@shop/storefront-core'
import { yieldToMain } from './scheduling'

/**
 * Client-side "insights" for the products in view (price band, best-matching brand). It stands in
 * for the kind of ranking and personalisation work real shops run in the browser when filters
 * change. It is deliberately CPU-bound and deterministic: that is what the performance lab needs
 * to demonstrate INP, and the cost is tuned with `passes`, not with sleeps.
 */
export interface Insights {
  averagePrice: number
  topBrand: string
}

/** Passes over the products. One pass over a page of products costs roughly 0.1 ms on a laptop. */
export const DEFAULT_PASSES = 2500

function hash(text: string, seed: number): number {
  let h = 2166136261 ^ seed
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619)
  return h >>> 0
}

/** One scoring pass: a per-product score mixing name, brand and price. Returns brand -> score. */
export function scoringPass(products: readonly ProductSummary[], seed: number) {
  const scores = new Map<string, number>()
  for (const product of products) {
    const score =
      (hash(product.name, seed) % 1000) +
      (hash(product.brand.name, seed) % 100) +
      product.price.current / 100
    scores.set(product.brand.name, (scores.get(product.brand.name) ?? 0) + score)
  }
  return scores
}

function summarize(products: readonly ProductSummary[], totals: Map<string, number>): Insights {
  let topBrand = ''
  let best = -1
  for (const [brand, score] of totals) {
    if (score > best) {
      best = score
      topBrand = brand
    }
  }
  const sum = products.reduce((acc, p) => acc + p.price.current, 0)
  return { averagePrice: products.length ? Math.round(sum / products.length) : 0, topBrand }
}

function accumulate(into: Map<string, number>, pass: Map<string, number>) {
  for (const [brand, score] of pass) into.set(brand, (into.get(brand) ?? 0) + score)
}

/** Everything in one synchronous task. This is the baseline behaviour. */
export function computeInsightsSync(
  products: readonly ProductSummary[],
  passes = DEFAULT_PASSES,
): Insights {
  const totals = new Map<string, number>()
  for (let seed = 0; seed < passes; seed++) accumulate(totals, scoringPass(products, seed))
  return summarize(products, totals)
}

/**
 * The same result, computed in slices of at most `sliceMs`, yielding between slices so input and
 * rendering are never blocked for longer than one slice. Returns `undefined` if `isCancelled`
 * turned true meanwhile (a newer filter change superseded this run).
 */
export async function computeInsightsYielding(
  products: readonly ProductSummary[],
  options: { passes?: number; sliceMs?: number; isCancelled?: () => boolean } = {},
): Promise<Insights | undefined> {
  const { passes = DEFAULT_PASSES, sliceMs = 8, isCancelled = () => false } = options
  const totals = new Map<string, number>()
  let sliceStart = performance.now()
  for (let seed = 0; seed < passes; seed++) {
    accumulate(totals, scoringPass(products, seed))
    if (performance.now() - sliceStart >= sliceMs) {
      await yieldToMain()
      if (isCancelled()) return undefined
      sliceStart = performance.now()
    }
  }
  return isCancelled() ? undefined : summarize(products, totals)
}
