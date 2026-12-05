// Pure helpers that turn raw measurement files into the tables in PERFORMANCE.md.
export const median = (values) => {
  const sorted = [...values].sort((a, b) => a - b)
  const mid = sorted.length >> 1
  return sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2
}

export const ms = (v) => (v === undefined ? '–' : `${Math.round(v)} ms`)
export const cls = (v) => (v === undefined ? '–' : v.toFixed(3))
export const delta = (before, after) => {
  if (before === undefined || after === undefined) return '–'
  if (before === 0) return after === 0 ? 'no change' : `+${after.toFixed(3)}`
  const pct = Math.round(((after - before) / before) * 100)
  return `${pct > 0 ? '+' : ''}${pct} %`
}

/** Median of each metric across Lighthouse reports of one URL. */
export function summarizeLighthouse(reports) {
  const pick = (id) => median(reports.map((r) => r.audits[id].numericValue))
  return {
    runs: reports.length,
    performance: median(reports.map((r) => r.categories.performance.score)) * 100,
    lcp: pick('largest-contentful-paint'),
    cls: pick('cumulative-layout-shift'),
    tbt: pick('total-blocking-time'),
    bytes: pick('total-byte-weight'),
  }
}

export const pageOf = (url) => {
  const path = new URL(url).pathname
  if (path === '/de') return 'home'
  if (path.startsWith('/de/c/')) return 'plp'
  if (path.startsWith('/de/p/')) return 'pdp'
  return path
}

const row = (cells) => `| ${cells.join(' | ')} |`

export function renderTables({ inp, lighthouse }) {
  const lines = []
  const b = inp.baseline
  const o = inp.optimized
  lines.push('### Real Chrome, 4x CPU throttle, slow-4G-like network (Playwright)', '')
  lines.push(
    `Median of ${b.runs} runs per mode. INP is measured while toggling filters in the mobile filter drawer on the PLP.`,
    '',
  )
  lines.push(row(['Metric', 'Page', 'Baseline', 'Optimized', 'Change']))
  lines.push(row(['---', '---', '---:', '---:', '---:']))
  lines.push(
    row([
      'INP',
      'PLP filters',
      ms(b.inp.median),
      ms(o.inp.median),
      delta(b.inp.median, o.inp.median),
    ]),
  )
  for (const page of ['home', 'plp', 'pdp']) {
    lines.push(
      row([
        'LCP',
        page,
        ms(b.loads[page].lcp),
        ms(o.loads[page].lcp),
        delta(b.loads[page].lcp, o.loads[page].lcp),
      ]),
    )
  }
  for (const page of ['home', 'plp', 'pdp']) {
    lines.push(
      row([
        'CLS',
        page,
        cls(b.loads[page].cls),
        cls(o.loads[page].cls),
        delta(b.loads[page].cls, o.loads[page].cls),
      ]),
    )
  }
  lines.push('', '### Lighthouse CI, mobile emulation, simulated throttling', '')
  const first = Object.values(lighthouse.baseline)[0]
  lines.push(`Median of ${first?.runs ?? '?'} runs per page.`, '')
  lines.push(row(['Page', 'Metric', 'Baseline', 'Optimized', 'Change']))
  lines.push(row(['---', '---', '---:', '---:', '---:']))
  for (const page of Object.keys(lighthouse.baseline)) {
    const lb = lighthouse.baseline[page]
    const lo = lighthouse.optimized[page]
    if (!lo) continue
    lines.push(
      row([page, 'Performance score', Math.round(lb.performance), Math.round(lo.performance), '']),
    )
    lines.push(row([page, 'LCP (simulated)', ms(lb.lcp), ms(lo.lcp), delta(lb.lcp, lo.lcp)]))
    lines.push(row([page, 'CLS', cls(lb.cls), cls(lo.cls), delta(lb.cls, lo.cls)]))
    lines.push(row([page, 'TBT', ms(lb.tbt), ms(lo.tbt), delta(lb.tbt, lo.tbt)]))
    lines.push(
      row([
        page,
        'Transfer size',
        `${Math.round(lb.bytes / 1024)} KiB`,
        `${Math.round(lo.bytes / 1024)} KiB`,
        delta(lb.bytes, lo.bytes),
      ]),
    )
  }
  return lines.join('\n')
}

/** Replaces the generated region between the markers, leaving the prose untouched. */
export function injectResults(markdown, generated) {
  const start = '<!-- results:start -->'
  const end = '<!-- results:end -->'
  const i = markdown.indexOf(start)
  const j = markdown.indexOf(end)
  if (i === -1 || j === -1 || j < i)
    throw new Error('PERFORMANCE.md is missing the results markers')
  return `${markdown.slice(0, i + start.length)}\n\n${generated}\n\n${markdown.slice(j)}`
}
