import { sessionId } from '#src/http'
import { readWishlist } from '#src/store'

export default defineEventHandler((event) => readWishlist(sessionId(event)))
