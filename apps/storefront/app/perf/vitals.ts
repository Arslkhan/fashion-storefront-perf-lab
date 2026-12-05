import type { PerfMode } from './mode'

export const METRIC_NAMES = ['LCP', 'INP', 'CLS'] as const
export type MetricName = (typeof METRIC_NAMES)[number]
export type PageType = 'home' | 'plp' | 'pdp' | 'basket' | 'wishlist' | 'other'

export interface MetricSample {
  name: MetricName
  value: number
  rating: 'good' | 'needs-improvement' | 'poor'
  /** Short human-readable cause from the attribution build, e.g. an element selector. */
  attribution?: string
}

export interface VitalsReport {
  /** One id per page load; a later report with the same id replaces the earlier one. */
  id: string
  mode: PerfMode
  pageType: PageType
  path: string
  metrics: MetricSample[]
  receivedAt?: number
}

/** Maps a pathname (with or without locale prefix) to its page template. */
export function pageTypeFromPath(pathname: string): PageType {
  const path = pathname.replace(/^\/(de|en)(?=\/|$)/, '') || '/'
  if (path === '/') return 'home'
  if (path.startsWith('/c/')) return 'plp'
  if (path.startsWith('/p/')) return 'pdp'
  if (path.startsWith('/basket')) return 'basket'
  if (path.startsWith('/wishlist')) return 'wishlist'
  return 'other'
}

const RATINGS = new Set(['good', 'needs-improvement', 'poor'])
const MODES = new Set(['baseline', 'optimized'])
const PAGE_TYPES = new Set(['home', 'plp', 'pdp', 'basket', 'wishlist', 'other'])

/** Validates untrusted beacon input. Returns `undefined` for anything malformed. */
export function parseVitalsReport(input: unknown): VitalsReport | undefined {
  if (!input || typeof input !== 'object') return undefined
  const r = input as Record<string, unknown>
  if (typeof r.id !== 'string' || r.id.length === 0 || r.id.length > 64) return undefined
  if (typeof r.mode !== 'string' || !MODES.has(r.mode)) return undefined
  if (typeof r.pageType !== 'string' || !PAGE_TYPES.has(r.pageType)) return undefined
  if (typeof r.path !== 'string' || r.path.length > 300) return undefined
  if (!Array.isArray(r.metrics) || r.metrics.length > 3) return undefined
  const metrics: MetricSample[] = []
  for (const m of r.metrics as Record<string, unknown>[]) {
    if (!m || typeof m !== 'object') return undefined
    if (!(METRIC_NAMES as readonly unknown[]).includes(m.name)) return undefined
    if (typeof m.value !== 'number' || !Number.isFinite(m.value) || m.value < 0) return undefined
    if (typeof m.rating !== 'string' || !RATINGS.has(m.rating)) return undefined
    metrics.push({
      name: m.name as MetricName,
      value: m.value,
      rating: m.rating as MetricSample['rating'],
      attribution: typeof m.attribution === 'string' ? m.attribution.slice(0, 200) : undefined,
    })
  }
  return {
    id: r.id,
    mode: r.mode as PerfMode,
    pageType: r.pageType as PageType,
    path: r.path,
    metrics,
  }
}

/** 75th percentile (nearest rank), the statistic Core Web Vitals thresholds are assessed at. */
export function percentile75(values: number[]): number | undefined {
  if (!values.length) return undefined
  const sorted = [...values].sort((a, b) => a - b)
  return sorted[Math.max(0, Math.ceil(sorted.length * 0.75) - 1)]
}

export interface VitalsRow {
  mode: PerfMode
  pageType: PageType
  samples: number
  lcp?: number
  inp?: number
  cls?: number
}

/** One row per (mode, page type) with p75 per metric. Missing metrics stay undefined. */
export function summarizeVitals(reports: readonly VitalsReport[]): VitalsRow[] {
  const groups = new Map<string, VitalsReport[]>()
  for (const report of reports) {
    const key = `${report.mode}:${report.pageType}`
    groups.set(key, [...(groups.get(key) ?? []), report])
  }
  const valuesOf = (rs: VitalsReport[], name: MetricName) =>
    rs.flatMap((r) => r.metrics.filter((m) => m.name === name).map((m) => m.value))
  return [...groups.values()]
    .map((rs) => ({
      mode: rs[0]!.mode,
      pageType: rs[0]!.pageType,
      samples: rs.length,
      lcp: percentile75(valuesOf(rs, 'LCP')),
      inp: percentile75(valuesOf(rs, 'INP')),
      cls: percentile75(valuesOf(rs, 'CLS')),
    }))
    .sort((a, b) => a.pageType.localeCompare(b.pageType) || a.mode.localeCompare(b.mode))
}

/** Core Web Vitals "good" thresholds (web.dev). */
export const THRESHOLDS: Record<MetricName, number> = { LCP: 2500, INP: 200, CLS: 0.1 }
