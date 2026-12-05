import { onCLS, onINP, onLCP, type Metric } from 'web-vitals/attribution'
import { pageTypeFromPath, type MetricSample, type VitalsReport } from '~/perf/vitals'

declare global {
  interface Window {
    /** Latest metrics of this page load; read by the Playwright collector. */
    __vitals?: Record<string, MetricSample>
    __flushVitals?: () => void
  }
}

function describeAttribution(metric: Metric & { attribution?: Record<string, unknown> }) {
  const a = metric.attribution ?? {}
  switch (metric.name) {
    case 'LCP':
      return typeof a.target === 'string' ? a.target : undefined
    case 'INP':
      return typeof a.interactionTarget === 'string'
        ? `${a.interactionTarget} (${String(a.interactionType)}; input delay ${Math.round(Number(a.inputDelay))}ms, processing ${Math.round(Number(a.processingDuration))}ms, presentation ${Math.round(Number(a.presentationDelay))}ms)`
        : undefined
    case 'CLS':
      return typeof a.largestShiftTarget === 'string' ? a.largestShiftTarget : undefined
    default:
      return undefined
  }
}

/**
 * Field measurement (RUM) with the web-vitals attribution build. Metrics are kept in memory and
 * sent once the page is hidden or unloaded; the server keeps the latest report per page load.
 */
export default defineNuxtPlugin(() => {
  const { mode } = usePerfMode()
  const id = crypto.randomUUID()
  const path = location.pathname
  const metrics: Record<string, MetricSample> = (window.__vitals = {})

  const record = (metric: Metric) => {
    metrics[metric.name] = {
      name: metric.name as MetricSample['name'],
      value: metric.value,
      rating: metric.rating,
      attribution: describeAttribution(metric),
    }
  }
  // reportAllChanges: INP and CLS keep changing until the page is hidden.
  onLCP(record, { reportAllChanges: true })
  onINP(record, { reportAllChanges: true })
  onCLS(record, { reportAllChanges: true })

  const flush = () => {
    const samples = Object.values(metrics)
    if (!samples.length) return
    const report: VitalsReport = {
      id,
      mode,
      pageType: pageTypeFromPath(path),
      path,
      metrics: samples,
    }
    const body = JSON.stringify(report)
    if (!navigator.sendBeacon?.('/api/vitals', new Blob([body], { type: 'application/json' }))) {
      void fetch('/api/vitals', { method: 'POST', body, keepalive: true })
    }
  }
  window.__flushVitals = flush
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') flush()
  })
  addEventListener('pagehide', flush)
})
