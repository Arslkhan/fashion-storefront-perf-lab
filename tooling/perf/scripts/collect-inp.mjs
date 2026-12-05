// Measures INP in a real Chrome under 4x CPU throttling (a mid-range phone) and a slow-4G-like
// network, driving the PLP filter interaction. Results: results/inp-<mode>.json.
//   node scripts/collect-inp.mjs <baseline|optimized> [runs] [port]
// Expects `node scripts/serve.mjs <mode> <port>` to be running.
import { chromium } from '@playwright/test'
import { existsSync, mkdirSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { resolve } from 'node:path'

const [mode = 'optimized', runsArg = '7', portArg = '3000'] = process.argv.slice(2)
const runs = Number(runsArg)
const origin = `http://localhost:${portArg}`
const CPU_THROTTLE = 4
const MAC_CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
const executablePath = process.env.CHROME_PATH || (existsSync(MAC_CHROME) ? MAC_CHROME : undefined)

const median = (values) => {
  const sorted = [...values].sort((a, b) => a - b)
  const mid = sorted.length >> 1
  return sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2
}

async function newThrottledPage(browser) {
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 2,
    isMobile: true,
    hasTouch: true,
  })
  const page = await context.newPage()
  const cdp = await context.newCDPSession(page)
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: CPU_THROTTLE })
  await cdp.send('Network.enable')
  await cdp.send('Network.emulateNetworkConditions', {
    offline: false,
    latency: 150,
    downloadThroughput: (1.6 * 1024 * 1024) / 8,
    uploadThroughput: (750 * 1024) / 8,
  })

  return { context, page }
}

const PDP = 'maison-verre-heritage-basic-t-shirt-yellow-14'
const LOAD_PATHS = { home: '/de', plp: '/de/c/women', pdp: `/de/p/${PDP}` }

/** Observed LCP and CLS of a cold load under the same throttling (no interaction). */
async function measureLoad(browser, path) {
  const { context, page } = await newThrottledPage(browser)
  await page.goto(`${origin}${path}`, { waitUntil: 'load' })
  await page.waitForTimeout(2500)
  const vitals = await page.evaluate(() => window.__vitals)
  await context.close()
  return { lcp: vitals?.LCP?.value, cls: vitals?.CLS?.value ?? 0 }
}

async function measureOnce(browser) {
  const { context, page } = await newThrottledPage(browser)
  await page.goto(`${origin}/de/c/women`, { waitUntil: 'networkidle' })
  // Give hydration and idle work time to finish before interacting, like a user who waits for the page.
  await page.waitForTimeout(1500)

  // Open the filter drawer, then toggle a brand and a colour: the interactions real shoppers repeat.
  await page
    .getByRole('button', { name: /filter/i })
    .first()
    .tap()
  const dialog = page.getByRole('dialog')
  await dialog.waitFor()
  const boxes = dialog.getByRole('checkbox')
  await boxes.nth(0).tap()
  await page.waitForTimeout(600)
  await boxes.nth(1).tap()
  await page.waitForTimeout(600)
  await boxes.nth(2).tap()
  await page.waitForTimeout(1200)

  const vitals = await page.evaluate(() => {
    window.__flushVitals?.()
    return window.__vitals
  })
  await context.close()
  return vitals
}

const browser = await chromium.launch({ executablePath, headless: true })
const samples = []
for (let i = 0; i < runs; i++) {
  const vitals = await measureOnce(browser)
  samples.push({
    inp: vitals?.INP?.value,
    inpAttribution: vitals?.INP?.attribution,
    cls: vitals?.CLS?.value,
    lcp: vitals?.LCP?.value,
  })
  console.log(`run ${i + 1}/${runs}: INP ${Math.round(samples[i].inp ?? NaN)} ms`)
}
const loads = {}
for (const [name, path] of Object.entries(LOAD_PATHS)) {
  const runsOf = []
  for (let i = 0; i < runs; i++) runsOf.push(await measureLoad(browser, path))
  loads[name] = {
    lcp: median(runsOf.map((r) => r.lcp).filter((v) => typeof v === 'number')),
    cls: median(runsOf.map((r) => r.cls)),
    runs: runsOf,
  }
  console.log(`${name}: LCP ${Math.round(loads[name].lcp)} ms, CLS ${loads[name].cls.toFixed(3)}`)
}
await browser.close()

const inps = samples.map((s) => s.inp).filter((v) => typeof v === 'number')
const result = {
  mode,
  runs,
  cpuThrottle: CPU_THROTTLE,
  chrome: browser.version(),
  collectedAt: new Date().toISOString(),
  inp: { median: median(inps), min: Math.min(...inps), max: Math.max(...inps), values: inps },
  samples,
  loads,
}
const out = resolve(fileURLToPath(import.meta.url), '../../results')
mkdirSync(out, { recursive: true })
writeFileSync(resolve(out, `inp-${mode}.json`), JSON.stringify(result, null, 2) + '\n')
console.log(`INP median (${mode}): ${Math.round(result.inp.median)} ms`)
