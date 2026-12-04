import { guard, parseBody, sessionId } from '#src/http'
import { addBasketItemBody } from '#src/schemas'
import { addBasketItem } from '#src/store'

export default defineEventHandler(async (event) => {
  const sid = sessionId(event)
  const { variantId, quantity } = await parseBody(event, addBasketItemBody)
  return guard(() => addBasketItem(sid, variantId, quantity))
})
