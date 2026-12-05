# fashion-storefront-perf-lab

A local headless-commerce storefront used as a **Core Web Vitals performance lab** (INP, CLS, LCP).
It has a framework-agnostic SDK, a Nuxt module with keyed composables and server-side RPC methods,
a Vue UI library with Storybook, a Nuxt app, and a mock commerce API. A runtime flag switches the
app between a deliberately slow `baseline` and an `optimized` mode so the fixes can be measured.

The shop is a fictional brand, "Linden & Row". Independent project: no affiliation with any
commerce vendor, and no vendor branding or credentials are used.

**Headline result** (real Chrome, 4x CPU throttle, median of 9 runs): filter INP 320 ms → 80 ms,
CLS 0.047 → 0. Methods, caveats and every number: [PERFORMANCE.md](PERFORMANCE.md).

## Architecture

```mermaid
flowchart LR
  subgraph Browser
    UI["Vue pages and components<br/>@shop/ui"]
    RUM["web-vitals plugin"]
  end
  subgraph Nuxt["Nuxt app (apps/storefront)"]
    Pages["Pages, i18n, SEO"]
    Composables["Keyed composables<br/>useProducts, useBasket, ..."]
    RPC["POST /api/rpc/:method"]
    Vitals["/api/vitals and /perf"]
  end
  subgraph SDK["packages"]
    Module["storefront-nuxt<br/>module, session, useRpc"]
    Core["storefront-core<br/>client, cache, filters, types"]
  end
  Mock["mock-commerce-api<br/>Nitro, 2,000 seeded products"]

  UI --> Pages --> Composables --> Module
  Module --> RPC --> Core
  Core -->|"HTTP + read cache"| Mock
  RUM -->|"sendBeacon"| Vitals
```

| Path                         | What it is                                                                                           |
| ---------------------------- | ---------------------------------------------------------------------------------------------------- |
| `packages/storefront-core`   | Typed commerce client, RPC method registry, `CacheStore` (in-memory), filter-state and URL utilities |
| `packages/storefront-nuxt`   | Nuxt module: session cookie, `/api/rpc/:method`, `useRpc` and keyed composables                      |
| `packages/ui`                | Accessible Vue components, one Storybook story each                                                  |
| `packages/mock-commerce-api` | Nitro backend: catalogue with facets, basket, wishlist, configurable latency                         |
| `apps/storefront`            | Nuxt 4 app: home, PLP, PDP, basket, wishlist, `de`/`en`, `/perf` dashboard                           |
| `tooling/perf`               | Lighthouse CI configs, Playwright INP collector, report generator                                    |
| `tooling/*`                  | Shared tsconfig, ESLint and Prettier configs                                                         |

RPC methods run on the server (`POST /api/rpc/:method`); during SSR they are called in-process. The
catalogue is cached for 30 s; basket and wishlist are never cached. `CacheStore` has an
in-memory default and a Redis adapter (see below).

## Run it

Requires Node 22+ and pnpm (`corepack enable pnpm`).

```bash
pnpm install
pnpm dev          # mock API on :4000 and the storefront on :3000
```

Open <http://localhost:3000> (redirects to `/de`; English is `/en`). Storybook:
`pnpm --filter @shop/ui storybook` (port 6006).

Mock latency is configurable: `NITRO_LATENCY_MS` (default 50) and `NITRO_LATENCY_JITTER_MS`
(default 30) when starting the mock API.

## Switch PERF_MODE

| Mode        | Behaviour                                                                                          |
| ----------- | -------------------------------------------------------------------------------------------------- |
| `optimized` | Default. The production-quality behaviour.                                                         |
| `baseline`  | Client-only USP bar, synchronous heavy filter work, unsized images, eager hydration, full payloads |

```bash
PERF_MODE=baseline pnpm dev                       # build/dev default
NUXT_PUBLIC_PERF_MODE=baseline pnpm --filter @shop/storefront preview   # runtime override
```

The active mode is on `<html data-perf-mode>` and at `/perf`. Browse the shop, then open `/perf` to
see LCP, INP and CLS (p75 per page type) with attribution for your own session.

## Test

```bash
pnpm check                                  # format, lint, typecheck, unit tests
pnpm build                                  # needed once before the e2e and perf runs
pnpm --filter @shop/storefront test:e2e     # Playwright: flows, axe (WCAG 2.1 A/AA), keyboard, mobile
```

Playwright uses your installed Chrome locally. In CI it uses Chromium
(`playwright install --with-deps chromium`).

## Measure performance

```bash
pnpm build
cd tooling/perf
pnpm lhci:baseline        # Lighthouse CI, mobile, simulated throttling, no assertions
pnpm lhci:optimized       # same, and fails on budget violations (LCP is a warning for now)
node scripts/serve.mjs optimized 3200 4200 &
node scripts/collect-inp.mjs optimized 9 3200   # real Chrome, 4x CPU, slow-4G network
pnpm report               # rewrites the results tables in PERFORMANCE.md
```

Set `CHROME_PATH` if Chrome is not in the default macOS location.

## Optional: Redis cache and OpenTelemetry

Both are off by default and need an extra package that you install yourself.

```bash
docker compose up -d redis
pnpm --filter @shop/storefront add ioredis
NUXT_STOREFRONT_CACHE_REDIS_URL=redis://localhost:6379 pnpm dev
```

`createRedisCache` (in `storefront-core`) takes any ioredis-style client. Redis failures count as
cache misses and are logged, so an outage never breaks a page. If `ioredis` is missing or the URL is
unreachable at start-up, the server logs a warning and uses the in-memory cache.

```bash
pnpm --filter @shop/storefront add @opentelemetry/api   # plus an SDK registered by your app
NUXT_STOREFRONT_TELEMETRY_ENABLED=true pnpm dev
```

With telemetry enabled, each RPC call runs in a span named `rpc <method>` (errors are recorded).
Without the package it logs a warning and does nothing. Exporter and SDK setup are left to the host.

## Status

Done: monorepo and tooling, mock API, SDK and Nuxt module, UI library and Storybook, pages, the
performance lab, unit and end-to-end tests, Redis cache adapter, OpenTelemetry hook.

Verified: the Redis adapter and the OpenTelemetry hook are unit-tested against fakes, and the
fallbacks were checked by running the server without the packages. Not verified: a run against a
real Redis server or a real OpenTelemetry SDK (neither was available where this was built).

Not done: Nuxt composable tests with `@nuxt/test-utils`, and reducing the shared entry bundle that
dominates Lighthouse's simulated LCP.
