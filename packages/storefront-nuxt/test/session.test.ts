import { describe, expect, it } from 'vitest'
import {
  isValidSessionId,
  startsSession,
  upsertCookieHeader,
} from '../src/runtime/server/utils/session'

describe('isValidSessionId', () => {
  it('accepts uuids and rejects junk', () => {
    expect(isValidSessionId('0b3d5b8e-8f2a-4c7e-9a31-5f6d7e8a9b0c')).toBe(true)
    expect(isValidSessionId(undefined)).toBe(false)
    expect(isValidSessionId('short')).toBe(false)
    expect(isValidSessionId('x'.repeat(65))).toBe(false)
    expect(isValidSessionId('abc; drop table session --')).toBe(false)
  })
})

describe('upsertCookieHeader', () => {
  it('adds to an empty header', () => {
    expect(upsertCookieHeader(undefined, 'sf', 'v')).toBe('sf=v')
  })

  it('replaces an existing value and keeps other cookies', () => {
    expect(upsertCookieHeader('a=1; sf=old; b=2', 'sf', 'new')).toBe('a=1; b=2; sf=new')
  })

  it('does not mistake a longer cookie name for the same one', () => {
    expect(upsertCookieHeader('sf_other=1', 'sf', 'v')).toBe('sf_other=1; sf=v')
  })
})

describe('startsSession', () => {
  it('starts sessions for pages and RPC calls', () => {
    expect(startsSession('/')).toBe(true)
    expect(startsSession('/de/c/women')).toBe(true)
    expect(startsSession('/api/rpc/getBasket')).toBe(true)
  })

  it('skips assets and other API routes', () => {
    expect(startsSession('/_nuxt/entry.js')).toBe(false)
    expect(startsSession('/favicon.ico')).toBe(false)
    expect(startsSession('/api/products')).toBe(false)
    expect(startsSession('/_ipx/w_100/x.png')).toBe(false)
  })
})
