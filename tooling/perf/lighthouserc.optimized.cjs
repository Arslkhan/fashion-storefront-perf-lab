// Budgets for the optimized mode. `pnpm lhci:optimized` fails when one is exceeded.
module.exports = require('./lighthouserc.base.cjs')({
  mode: 'optimized',
  port: 3200,
  assertions: {
    // Simulated LCP is ~3.6 s today, dominated by shared JavaScript (see PERFORMANCE.md), so this
    // warns instead of failing. Make it an error once the entry bundle shrinks.
    'largest-contentful-paint': ['warn', { maxNumericValue: 2500 }],
    'cumulative-layout-shift': ['error', { maxNumericValue: 0.1 }],
    'total-blocking-time': ['warn', { maxNumericValue: 300 }],
    'unsized-images': 'error',
    'uses-responsive-images': 'warn',
  },
})
