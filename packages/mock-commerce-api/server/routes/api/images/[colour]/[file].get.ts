import { placeholderSvg } from '#src/placeholder'
import { COLOURS } from '#src/seed/taxonomy'

/** `/api/images/<colour>/<productId>-<n>.svg?w=800&h=1000` */
export default defineEventHandler((event) => {
  const { colour, file } = getRouterParams(event)
  const match = /^(\d+)-(\d+)\.svg$/.exec(file ?? '')
  const found = COLOURS.find((c) => c.id === colour)
  if (!match || !found) throw createError({ statusCode: 404, statusMessage: 'Image not found' })

  const { w, h } = getQuery(event)
  const clamp = (v: unknown, fallback: number) => {
    const n = Number(v)
    return Number.isFinite(n) ? Math.min(Math.max(Math.round(n), 16), 2400) : fallback
  }
  setResponseHeaders(event, {
    'content-type': 'image/svg+xml; charset=utf-8',
    'cache-control': 'public, max-age=31536000, immutable',
  })
  return placeholderSvg({
    hex: found.hex,
    label: `Placeholder ${match[1]}`,
    variant: Number(match[2]),
    width: clamp(w, 800),
    height: clamp(h, 1000),
  })
})
