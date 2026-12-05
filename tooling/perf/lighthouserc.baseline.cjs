// Baseline is measured, not asserted: it exists to show what the optimized mode improves on.
module.exports = require('./lighthouserc.base.cjs')({ mode: 'baseline', port: 3100 })
