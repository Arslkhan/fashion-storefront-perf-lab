// Starts the built mock API and storefront in one PERF_MODE and keeps them up until stopped.
//   node scripts/serve.mjs <baseline|optimized> [storefrontPort] [apiPort]
// Prints "READY <url>" once both answer, so Lighthouse CI can wait on it.
import { spawn } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { resolve } from 'node:path'

const [mode = 'optimized', storefrontPort = '3000', apiPort = '4000'] = process.argv.slice(2)
if (!['baseline', 'optimized'].includes(mode)) {
  console.error(`Unknown mode "${mode}". Use baseline or optimized.`)
  process.exit(1)
}
const root = resolve(fileURLToPath(import.meta.url), '../../../..')
const children = []

function start(name, cwd, port, env) {
  const child = spawn('node', ['.output/server/index.mjs'], {
    cwd: resolve(root, cwd),
    env: { ...process.env, PORT: port, NITRO_PORT: port, ...env },
    stdio: ['ignore', 'inherit', 'inherit'],
  })
  child.on('exit', (code) => {
    if (code) console.error(`${name} exited with code ${code} (is it built? run \`pnpm build\`)`)
    stop(code ?? 0)
  })
  children.push(child)
}

function stop(code = 0) {
  for (const child of children) child.kill()
  process.exit(code)
}
process.on('SIGINT', () => stop())
process.on('SIGTERM', () => stop())

async function waitFor(url) {
  for (let i = 0; i < 100; i++) {
    try {
      if ((await fetch(url)).ok) return
    } catch {
      /* not up yet */
    }
    await new Promise((r) => setTimeout(r, 200))
  }
  throw new Error(`${url} did not become ready`)
}

start('mock API', 'packages/mock-commerce-api', apiPort, {})
start('storefront', 'apps/storefront', storefrontPort, {
  NUXT_PUBLIC_PERF_MODE: mode,
  NUXT_STOREFRONT_API_BASE_URL: `http://localhost:${apiPort}`,
})
await waitFor(`http://localhost:${apiPort}/api/health`)
await waitFor(`http://localhost:${storefrontPort}/de`)
console.log(`READY http://localhost:${storefrontPort} (${mode})`)
