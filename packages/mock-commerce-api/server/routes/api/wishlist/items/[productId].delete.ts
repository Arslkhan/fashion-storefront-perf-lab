import { parseParams, sessionId } from '#src/http'
import { productIdParam } from '#src/schemas'
import { removeWishlistItem } from '#src/store'

export default defineEventHandler(async (event) => {
  const sid = sessionId(event)
  const { productId } = await parseParams(event, productIdParam)
  return removeWishlistItem(sid, productId)
})
