import { parseVitalsReport } from '../../app/perf/vitals'

/** Receives web-vitals beacons from `app/plugins/web-vitals.client.ts`. */
export default defineEventHandler(async (event) => {
  // sendBeacon posts a Blob with its own content type; read the text and parse it ourselves.
  const raw = await readRawBody(event, 'utf-8')
  let parsed: unknown
  try {
    parsed = raw ? JSON.parse(raw) : undefined
  } catch {
    parsed = undefined
  }
  const report = parseVitalsReport(parsed)
  if (!report) throw createError({ statusCode: 400, statusMessage: 'Invalid vitals report' })
  vitalsStore.save(report)
  setResponseStatus(event, 204)
  return null
})
