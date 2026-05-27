import { describe, expect, it } from 'vitest'
import { isRateLimitResponse, parseRateLimitFromHeaders } from '@/services/github'

describe('parseRateLimitFromHeaders', () => {
  it('reads limit headers when present', () => {
    const headers = new Headers({
      'x-ratelimit-limit': '60',
      'x-ratelimit-remaining': '42',
      'x-ratelimit-reset': '1710000000',
    })

    const info = parseRateLimitFromHeaders(headers)
    expect(info).toEqual({
      limit: 60,
      remaining: 42,
      resetAt: new Date(1710000000 * 1000),
    })
  })

  it('returns null when headers are missing', () => {
    expect(parseRateLimitFromHeaders(new Headers())).toBeNull()
  })
})

describe('isRateLimitResponse', () => {
  it('flags github rate limit 403', () => {
    expect(isRateLimitResponse(403, 'API rate limit exceeded')).toBe(true)
  })

  it('does not flag other 403 responses', () => {
    expect(isRateLimitResponse(403, 'Not Found')).toBe(false)
  })
})
