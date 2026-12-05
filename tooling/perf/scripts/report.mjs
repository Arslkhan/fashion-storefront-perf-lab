// Regenerates the results region of PERFORMANCE.md from results/*.json and results/lhci-*/.
import { readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { resolve } from 'node:path'
import { injectResults, pageOf, renderTables, summarizeLighthouse } from '../src/report.mjs'

const here = resolve(fileURLToPath(import.meta.url), '..')
const results = resolve(here, '../results')
const doc = resolve(here, '../../../PERFORMANCE.md')
const json = (path) => JSON.parse(readFileSync(path, 'utf8'))

const inp = {
  baseline: json(resolve(results, 'inp-baseline.json')),
  optimized: json(resolve(results, 'inp-optimized.json')),
}
const lighthouse = {}
for (const mode of ['baseline', 'optimized']) {
  const dir = resolve(results, `lhci-${mode}`)
  const byPage = {}
  for (const file of readdirSync(dir).filter((f) => f.endsWith('.report.json'))) {
    const report = json(resolve(dir, file))
    ;(byPage[pageOf(report.finalUrl)] ??= []).push(report)
  }
  lighthouse[mode] = Object.fromEntries(
    Object.entries(byPage).map(([k, v]) => [k, summarizeLighthouse(v)]),
  )
}

const env = `Chrome ${inp.optimized.chrome}, collected ${inp.optimized.collectedAt.slice(0, 10)}`
const generated = `_${env}._\n\n${renderTables({ inp, lighthouse })}`
writeFileSync(doc, injectResults(readFileSync(doc, 'utf8'), generated))
console.log(`Updated ${doc}`)
