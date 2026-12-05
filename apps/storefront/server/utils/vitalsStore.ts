import type { VitalsReport } from '../../app/perf/vitals'

const MAX_REPORTS = 1000
const reports = new Map<string, VitalsReport>()

/** In-memory store for development and demos. Replace with a real sink (e.g. OTLP) in production. */
export const vitalsStore = {
  /** Upserts by page-load id, so the final report of a page load replaces its earlier ones. */
  save(report: VitalsReport) {
    reports.delete(report.id)
    reports.set(report.id, { ...report, receivedAt: Date.now() })
    if (reports.size > MAX_REPORTS) reports.delete(reports.keys().next().value!)
  },
  all: () => [...reports.values()],
  clear: () => reports.clear(),
}
