import { sessionId } from '#src/http'
import { readBasket } from '#src/store'

export default defineEventHandler((event) => readBasket(sessionId(event)))
