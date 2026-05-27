import { describe, expect, it } from 'vitest'
import { formatRelative, formatStars } from '@/composables/useFormat'

describe('formatStars', () => {
  it('prints small counts as-is', () => {
    expect(formatStars(0)).toBe('0')
    expect(formatStars(999)).toBe('999')
  })

  it('formats thousands', () => {
    expect(formatStars(1200)).toBe('1.2k')
    expect(formatStars(8500)).toBe('8.5k')
  })

  it('formats millions', () => {
    expect(formatStars(1_200_000)).toBe('1.2M')
  })

  it('drops decimal on large k values', () => {
    expect(formatStars(49_200)).toBe('49k')
  })
})

describe('formatRelative', () => {
  it('handles minutes ago', () => {
    const t = new Date()
    t.setMinutes(t.getMinutes() - 5)
    expect(formatRelative(t.toISOString())).toMatch(/min ago/)
  })

  it('handles hours ago', () => {
    const t = new Date()
    t.setHours(t.getHours() - 3)
    expect(formatRelative(t.toISOString())).toMatch(/hr ago/)
  })

  it('handles days ago', () => {
    const t = new Date()
    t.setDate(t.getDate() - 4)
    expect(formatRelative(t.toISOString())).toMatch(/days ago/)
  })
})
