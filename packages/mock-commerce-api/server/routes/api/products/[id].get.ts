import { parseParams } from '#src/http'
import { idParam } from '#src/schemas'
import { getCatalog } from '#src/store'

export default defineEventHandler(async (event) => {
  const { id } = await parseParams(event, idParam)
  const product = getCatalog().getProduct(id)
  if (!product) throw createError({ statusCode: 404, statusMessage: `Product ${id} not found` })
  return product
})
