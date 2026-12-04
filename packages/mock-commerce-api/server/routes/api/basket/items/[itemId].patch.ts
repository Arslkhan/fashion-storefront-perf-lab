import { guard, parseBody, parseParams, sessionId } from '#src/http'
import { itemIdParam, updateBasketItemBody } from '#src/schemas'
import { updateBasketItem } from '#src/store'

export default defineEventHandler(async (event) => {
  const sid = sessionId(event)
  const { itemId } = await parseParams(event, itemIdParam)
  const { quantity } = await parseBody(event, updateBasketItemBody)
  return guard(() => updateBasketItem(sid, itemId, quantity))
})
