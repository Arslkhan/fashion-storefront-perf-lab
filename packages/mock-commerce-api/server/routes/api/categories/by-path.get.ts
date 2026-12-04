import { parseQuery } from '#src/http'
import { getCatalog } from '#src/store'
import { z } from 'zod'

export default defineEventHandler(async (event) => {
  const { path } = await parseQuery(event, z.object({ path: z.string().startsWith('/') }))
  const category = getCatalog().getCategoryByPath(path.replace(/\/$/, ''))
  if (!category) throw createError({ statusCode: 404, statusMessage: `Category ${path} not found` })
  return category
})
