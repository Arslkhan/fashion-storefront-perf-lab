import { parseQuery } from '#src/http'
import { productQuerySchema } from '#src/schemas'
import { getCatalog } from '#src/store'

export default defineEventHandler(async (event) => {
  const q = await parseQuery(event, productQuerySchema)
  return getCatalog().query({
    categoryPath: q.category,
    brands: q.brand,
    sizes: q.size,
    colours: q.colour,
    priceMin: q.priceMin,
    priceMax: q.priceMax,
    sort: q.sort,
    page: q.page,
    perPage: q.perPage,
    search: q.q,
  })
})
