# @shop/mock-commerce-api

Nitro/H3 mock commerce backend. Stands in for a real commerce API so the storefront can run
locally with no credentials. Data is generated at startup with a seeded faker (2,000 fashion
products, deterministic), kept in memory.

```bash
pnpm --filter @shop/mock-commerce-api dev   # http://localhost:4000
```

## Endpoints

| Method       | Path                                           | Notes                                                                                                              |
| ------------ | ---------------------------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| GET          | `/api/health`                                  | No latency applied                                                                                                 |
| GET          | `/api/categories`                              | Category tree                                                                                                      |
| GET          | `/api/categories/by-path?path=/women/clothing` | 404 if unknown                                                                                                     |
| GET          | `/api/brands`                                  |                                                                                                                    |
| GET          | `/api/products`                                | `category`, `brand`, `size`, `colour` (comma list), `priceMin`, `priceMax` (cents), `sort`, `page`, `perPage`, `q` |
| GET          | `/api/products/:id`                            |                                                                                                                    |
| GET          | `/api/products/:id/recommendations`            | Same category, ranked by brand/colour/rating                                                                       |
| GET          | `/api/images/:colour/:id-:n.svg`               | Generated placeholder, `?w=&h=`, immutable cache headers                                                           |
| GET/DELETE   | `/api/basket`                                  | Requires `x-session-id` header                                                                                     |
| POST         | `/api/basket/items`                            | `{ variantId, quantity }`; 409 above stock                                                                         |
| PATCH/DELETE | `/api/basket/items/:itemId`                    | `{ quantity }`                                                                                                     |
| GET          | `/api/wishlist`                                | Requires `x-session-id`                                                                                            |
| POST         | `/api/wishlist/items`                          | `{ productId }`                                                                                                    |
| DELETE       | `/api/wishlist/items/:productId`               |                                                                                                                    |

Prices are integers in cents (EUR). Facet counts follow multi-select semantics: each facet is
counted with every filter applied except its own.

## Latency

Every `/api` request (except health and images) is delayed by `NITRO_LATENCY_MS` (default 50)
plus random jitter up to `NITRO_LATENCY_JITTER_MS` (default 30). Override per request with the
`x-mock-latency: <ms>` header (capped at 5000). The applied delay is returned in
`x-mock-latency-applied`.
