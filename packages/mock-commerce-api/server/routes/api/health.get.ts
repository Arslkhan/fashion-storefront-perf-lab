import { getCatalog } from '#src/store'

export default defineEventHandler(() => ({ status: 'ok', products: getCatalog().products.length }))
