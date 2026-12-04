import { guard, parseBody, sessionId } from '#src/http'
import { wishlistBody } from '#src/schemas'
import { addWishlistItem } from '#src/store'

export default defineEventHandler(async (event) => {
  const sid = sessionId(event)
  const { productId } = await parseBody(event, wishlistBody)
  return guard(() => addWishlistItem(sid, productId))
})
