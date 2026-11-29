import { afterEach, describe, expect, it, vi } from 'vitest'
import { formatDate, getDaysUntilDeadline, parseLocalDate } from './format'

describe('parseLocalDate & formatDate (T-500)', () => {
  afterEach(() => {
    vi.unstubAllEnvs()
  })

  it('parses YYYY-MM-DD as local calendar date without shifting day in negative-offset TZ', () => {
    for (const tz of ['America/Los_Angeles', 'UTC', 'Asia/Jakarta']) {
      vi.stubEnv('TZ', tz)
      const parsed = parseLocalDate('2026-12-15')
      expect(parsed).not.toBeNull()
      expect(parsed?.getFullYear()).toBe(2026)
      expect(parsed?.getMonth()).toBe(11)
      expect(parsed?.getDate()).toBe(15)
      expect(formatDate('2026-12-15')).toBe('15 December 2026')
    }
  })

  it('returns No deadline listed for null or blank deadlines and rejects invalid calendar dates', () => {
    expect(formatDate(null)).toBe('No deadline listed')
    expect(formatDate(undefined)).toBe('No deadline listed')
    expect(formatDate('   ')).toBe('No deadline listed')
    expect(parseLocalDate('2026-02-30')).toBeNull()
  })
})

describe('getDaysUntilDeadline (T-500)', () => {
  afterEach(() => {
    vi.unstubAllEnvs()
  })

  it.each([
    'America/Los_Angeles',
    'UTC',
    'Asia/Jakarta',
  ])('computes exact local day delta across TZ=%s including DST boundaries', (tz) => {
    vi.stubEnv('TZ', tz)
    const localMorning = new Date(2026, 2, 7, 9, 0, 0) // March 7 (before US DST spring forward)
    expect(getDaysUntilDeadline('2026-03-07', localMorning)).toBe(0)
    expect(getDaysUntilDeadline('2026-03-09', localMorning)).toBe(2)
    expect(getDaysUntilDeadline('2026-03-05', localMorning)).toBe(-2)
  })

  it('returns null for null, blank, or invalid deadlines', () => {
    const fixedNow = new Date(2026, 10, 29)
    expect(getDaysUntilDeadline(null, fixedNow)).toBeNull()
    expect(getDaysUntilDeadline('', fixedNow)).toBeNull()
    expect(getDaysUntilDeadline('2026-02-30', fixedNow)).toBeNull()
  })
})
