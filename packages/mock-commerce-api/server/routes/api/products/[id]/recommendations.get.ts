import { parseParams } from '#src/http'
import { idParam } from '#src/schemas'
import { getCatalog } from '#src/store'

export default defineEventHandler(async (event) => {
  const { id } = await parseParams(event, idParam)
  const catalog = getCatalog()
  if (!catalog.getProduct(id))
    throw createError({ statusCode: 404, statusMessage: `Product ${id} not found` })
  return catalog.recommendations(id)
})
