import { getCatalog } from '#src/store'

export default defineEventHandler(() => getCatalog().categoryTree)
