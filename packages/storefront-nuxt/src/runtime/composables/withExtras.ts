/**
 * Adds fields to an `AsyncData` result while keeping it awaitable.
 *
 * Spreading an `AsyncData` copies its `then`, so `await` would resolve to the original object and
 * drop the added fields. Here `await composable()` resolves to the extended object instead.
 */
export function withExtras<A extends PromiseLike<unknown>, E extends object>(
  asyncData: A,
  extras: E,
): Promise<Omit<A, 'then' | 'catch' | 'finally'> & E> & Omit<A, 'then' | 'catch' | 'finally'> & E {
  const {
    then: _then,
    catch: _catch,
    finally: _finally,
    ...state
  } = asyncData as unknown as Record<string, unknown>
  const result = { ...state, ...extras } as Omit<A, 'then' | 'catch' | 'finally'> & E
  return Object.assign(
    Promise.resolve(asyncData).then(() => result),
    result,
  )
}
