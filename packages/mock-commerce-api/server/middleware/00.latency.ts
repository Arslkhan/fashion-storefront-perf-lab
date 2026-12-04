import { resolveLatency, sleep } from '#src/latency'

export default defineEventHandler(async (event) => {
  const path = getRequestURL(event).pathname
  const skip =
    !path.startsWith('/api/') || path === '/api/health' || path.startsWith('/api/images/')
  if (skip || event.method === 'OPTIONS') return
  const { latencyMs, latencyJitterMs } = useRuntimeConfig(event)
  const delay = resolveLatency(
    { baseMs: Number(latencyMs), jitterMs: Number(latencyJitterMs) },
    getHeader(event, 'x-mock-latency'),
  )
  setResponseHeader(event, 'x-mock-latency-applied', String(delay))
  await sleep(delay)
})
