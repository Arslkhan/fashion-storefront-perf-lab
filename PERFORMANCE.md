# Performance lab

The storefront ships two runtime modes so the same code can be measured before and after a set of
Core Web Vitals fixes. Switch with `PERF_MODE=baseline|optimized` (build-time default) or
`NUXT_PUBLIC_PERF_MODE` (runtime override). The default is `optimized`.

Every number below was produced by the scripts in `tooling/perf` and written into this file by
`pnpm perf:report`. Nothing is estimated or typed in by hand.

## Results

<!-- results:start -->

_Chrome 158.0.8127.108, collected 2026-12-05._

### Real Chrome, 4x CPU throttle, slow-4G-like network (Playwright)

Median of 9 runs per mode. INP is measured while toggling filters in the mobile filter drawer on the PLP.

| Metric | Page        | Baseline | Optimized | Change |
| ------ | ----------- | -------: | --------: | -----: |
| INP    | PLP filters |   320 ms |     80 ms |  -75 % |
| LCP    | home        |  1060 ms |    888 ms |  -16 % |
| LCP    | plp         |  1208 ms |   1040 ms |  -14 % |
| LCP    | pdp         |   980 ms |    996 ms |   +2 % |
| CLS    | home        |    0.047 |     0.000 | -100 % |
| CLS    | plp         |    0.047 |     0.000 | -100 % |
| CLS    | pdp         |    0.047 |     0.000 | -100 % |

### Lighthouse CI, mobile emulation, simulated throttling

Median of 5 runs per page.

| Page | Metric            | Baseline | Optimized |    Change |
| ---- | ----------------- | -------: | --------: | --------: |
| home | Performance score |       89 |        90 |           |
| home | LCP (simulated)   |  3694 ms |   3622 ms |      -2 % |
| home | CLS               |    0.049 |     0.000 |    -100 % |
| home | TBT               |     0 ms |      0 ms | no change |
| home | Transfer size     |  436 KiB |   439 KiB |      +1 % |
| plp  | Performance score |       86 |        85 |           |
| plp  | LCP (simulated)   |  4218 ms |   4295 ms |      +2 % |
| plp  | CLS               |    0.049 |     0.000 |    -100 % |
| plp  | TBT               |    21 ms |      1 ms |     -98 % |
| plp  | Transfer size     |  542 KiB |   528 KiB |      -3 % |
| pdp  | Performance score |      100 |        90 |           |
| pdp  | LCP (simulated)   |   907 ms |   3686 ms |    +306 % |
| pdp  | CLS               |    0.049 |     0.000 |    -100 % |
| pdp  | TBT               |     5 ms |      0 ms |    -100 % |
| pdp  | Transfer size     |  465 KiB |   468 KiB |      +1 % |

<!-- results:end -->

### Reading the numbers honestly

- **INP and CLS are the headline results.** INP drops from ~320 ms to ~80 ms and CLS from 0.047 to 0.
- **Lighthouse LCP is ~3.6 s (home, PDP) and ~4.3 s (PLP) in both modes.** Lighthouse's simulated
  throttling appears to attribute it mostly to the ~337 KB entry script, which both modes share (an inference from the request waterfall, not a separate measurement). The observed
  LCP in real Chrome is about 1 s in both. The image fixes are real (the hero request is discovered
  in the HTML with `fetchpriority=high`; in one representative home-page run the Lighthouse breakdown showed render delay of 1.1 s
  baseline versus 0.09 s optimized) but small next to the shared JavaScript cost. Reducing the entry bundle is the next
  LCP lever and is not done yet.
- **The Lighthouse performance score on the PDP falls from 100 to 90** for the same reason as the next point: the LCP element changed, so the simulated LCP rose. The Playwright rows show no real regression (980 ms vs 996 ms).
- **The baseline PDP shows a very low simulated LCP (~0.9 s) because Lighthouse picked the `<h1>` as
  the LCP element there**: the baseline gallery image is lazy and was not a candidate. That is a
  quirk of the baseline, not a win for it. Prefer the Playwright rows for LCP comparisons.
- The filter workload (`app/perf/insights.ts`) is synthetic and CPU-bound by design, tuned to
  behave like client-side ranking and personalisation. Absolute INP values depend on the machine;
  the before/after ratio is what carries over. Measured on one Apple M3 with Chrome's 4x CPU
  throttle, not on a physical phone.
- Single-run INP is noisy (baseline runs ranged ~300 ms to over 1 s), so medians of several runs
  are reported and the raw samples are in `tooling/perf/results/*.json`.

## What each mode does

| Area           | Baseline                                                                             | Optimized                                                                                                                        |
| -------------- | ------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------- |
| USP bar        | Rendered only after hydration (`<ClientOnly>`, no placeholder)                       | Server-rendered; every message sits in one grid cell, so the height is reserved from byte 1                                      |
| Filter click   | Heavy insights computed synchronously in the handler, then an immediate route change | State updates first; work runs after `scheduler.yield()` in 8 ms slices, cancelled by newer clicks; URL write debounced (250 ms) |
| Images         | Full-size file, no `srcset`, no `width`/`height`, lazy even for the hero             | `srcset` + `sizes`, intrinsic size, `fetchpriority=high` + preload for the LCP image only                                        |
| Listing data   | Full product documents in the Nuxt payload                                           | Sparse `fields=card` summaries (payload ~43 KB -> ~18 KB on the PLP)                                                             |
| Below the fold | Hydrated eagerly                                                                     | Footer, brand carousel and recommendations use `hydrate-on-visible`                                                              |

### Why each fix works

- **CLS, USP bar.** A client-only element inserts itself after first paint and pushes everything
  down. Rendering it on the server with its height reserved removes the shift entirely.
- **INP, filters.** INP is input delay + processing + the wait for the next paint. The baseline does
  all processing before the browser can paint the checked box. The optimized path updates the
  visible state, lets the browser paint, and does the rest in slices that never block for longer
  than one slice. `scheduler.yield()` keeps the continuation's priority; a `setTimeout` fallback
  covers browsers without it. Debouncing the URL write means rapid clicks cause one navigation and
  one request.
- **LCP, images.** The hero is the LCP element. A preload plus `fetchpriority=high` moves its
  request to the start; `srcset` stops phones downloading the 1600 px variant; explicit size
  attributes keep the layout stable.
- **Payload and hydration.** Smaller payloads parse faster and sparse fieldsets cut API bytes.
  Lazy hydration moves below-the-fold component work off the critical path.

## Reproduce

```bash
pnpm build                          # builds the mock API and the storefront
cd tooling/perf
pnpm lhci:baseline                  # Lighthouse CI, mobile, simulated throttling (5 runs per URL)
pnpm lhci:optimized                 # same, and enforces the budgets in lighthouserc.optimized.cjs (the LCP budget is a warning for now, see above)
node scripts/serve.mjs baseline 3100 4100 &    # then, in another shell:
node scripts/collect-inp.mjs baseline 9 3100   # real Chrome, 4x CPU throttle, slow-4G network
node scripts/serve.mjs optimized 3200 4200 &
node scripts/collect-inp.mjs optimized 9 3200
pnpm report                         # rewrites the results region above
```

Chrome is taken from `CHROME_PATH`, or the default macOS location. Field data from your own browsing
is collected by `app/plugins/web-vitals.client.ts` and shown at `/perf`.
