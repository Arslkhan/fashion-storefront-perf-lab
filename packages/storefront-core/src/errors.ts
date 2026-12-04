export class CommerceApiError extends Error {
  override readonly name = 'CommerceApiError'

  constructor(
    readonly status: number,
    message: string,
    readonly url?: string,
  ) {
    super(message)
  }
}
