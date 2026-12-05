import { parseQuery } from '#src/http'
import { productQuerySchema } from '#src/schemas'
import { getCatalog } from '#src/store'
import { toSummary } from '#src/summary'

export default defineEventHandler(async (event) => {
  const q = await parseQuery(event, productQuerySchema)
  const result = getCatalog().query({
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
  return q.fields === 'card' ? { ...result, products: result.products.map(toSummary) } : result
})
