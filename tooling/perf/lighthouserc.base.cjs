// Shared Lighthouse CI setup: mobile emulation with simulated (Lantern) throttling, which is
// Lighthouse's default and keeps runs comparable between machines and CI.
const { existsSync } = require('node:fs')

const MAC_CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
const PDP = 'maison-verre-heritage-basic-t-shirt-yellow-14'

module.exports = function createConfig({ mode, port, assertions = {} }) {
  const origin = `http://localhost:${port}`
  const chromePath = process.env.CHROME_PATH || (existsSync(MAC_CHROME) ? MAC_CHROME : undefined)
  return {
    ci: {
      collect: {
        url: [`${origin}/de`, `${origin}/de/c/women`, `${origin}/de/p/${PDP}`],
        numberOfRuns: Number(process.env.LHCI_RUNS ?? 5),
        startServerCommand: `node scripts/serve.mjs ${mode} ${port} ${Number(port) + 1000}`,
        startServerReadyPattern: 'READY',
        startServerReadyTimeout: 90000,
        chromePath,
        settings: { chromeFlags: '--headless=new --no-sandbox', onlyCategories: ['performance'] },
      },
      ...(Object.keys(assertions).length
        ? { assert: { aggregationMethod: 'median-run', assertions } }
        : {}),
      upload: { target: 'filesystem', outputDir: `results/lhci-${mode}` },
    },
  }
}
