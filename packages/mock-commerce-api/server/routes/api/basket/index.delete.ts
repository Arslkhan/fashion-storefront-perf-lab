import { sessionId } from '#src/http'
import { clearBasket } from '#src/store'

export default defineEventHandler((event) => clearBasket(sessionId(event)))
