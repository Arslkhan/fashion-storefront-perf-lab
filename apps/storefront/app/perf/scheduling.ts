type SchedulerLike = { yield?: () => Promise<void> }

/**
 * Give the main thread back so pending input and paints run first. Uses `scheduler.yield()` where
 * available (it keeps the continuation's priority); otherwise falls back to a macrotask.
 */
export function yieldToMain(): Promise<void> {
  const scheduler = (globalThis as { scheduler?: SchedulerLike }).scheduler
  if (typeof scheduler?.yield === 'function') return scheduler.yield()
  return new Promise((resolve) => setTimeout(resolve, 0))
}

/** Trailing-edge debounce with `cancel`, so one burst of calls results in one invocation. */
export function debounce<Args extends unknown[]>(fn: (...args: Args) => void, delayMs: number) {
  let timer: ReturnType<typeof setTimeout> | undefined
  const debounced = (...args: Args) => {
    clearTimeout(timer)
    timer = setTimeout(() => {
      timer = undefined
      fn(...args)
    }, delayMs)
  }
  debounced.cancel = () => {
    clearTimeout(timer)
    timer = undefined
  }
  debounced.pending = () => timer !== undefined
  return debounced
}
