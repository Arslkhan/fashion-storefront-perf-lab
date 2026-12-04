import { parseParams, sessionId } from '#src/http'
import { itemIdParam } from '#src/schemas'
import { removeBasketItem } from '#src/store'

export default defineEventHandler(async (event) => {
  const sid = sessionId(event)
  const { itemId } = await parseParams(event, itemIdParam)
  return removeBasketItem(sid, itemId)
})
