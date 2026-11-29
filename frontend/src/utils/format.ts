import type { OpportunityCategory } from '@/types'

const MONTHS_EN = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
]

const CALENDAR_DATE_RE = /^(\d{4})-(\d{2})-(\d{2})$/
const MS_PER_DAY = 1000 * 60 * 60 * 24

/**
 * Parses a `'YYYY-MM-DD'` date string as a local calendar date (`new Date(y, m - 1, d)`),
 * avoiding UTC midnight shifts across negative-offset timezones.
 */
export function parseLocalDate(isoDate: string): Date | null {
  const match = CALENDAR_DATE_RE.exec(isoDate.trim())
  if (!match) return null

  const year = Number(match[1])
  const month = Number(match[2])
  const day = Number(match[3])
  const date = new Date(year, month - 1, day)

  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day
  ) {
    return null
  }

  return date
}

function resolveDate(isoDate: string): Date | null {
  const trimmed = isoDate.trim()
  if (CALENDAR_DATE_RE.test(trimmed)) {
    return parseLocalDate(trimmed)
  }
  const parsed = new Date(trimmed)
  return Number.isNaN(parsed.getTime()) ? null : parsed
}

export function formatDate(isoDate: string | null | undefined): string {
  if (!isoDate || !isoDate.trim()) return 'No deadline listed'

  const date = resolveDate(isoDate)
  if (!date) return isoDate

  const day = date.getDate()
  const month = MONTHS_EN[date.getMonth()] ?? ''
  const year = date.getFullYear()
  return `${day} ${month} ${year}`
}

export function formatVerifiedTimestamp(isoDateTime: string): string {
  const date = new Date(isoDateTime)
  if (Number.isNaN(date.getTime())) return isoDateTime
  const day = date.getDate()
  const month = (MONTHS_EN[date.getMonth()] ?? '').slice(0, 3)
  const hours = String(date.getHours()).padStart(2, '0')
  const minutes = String(date.getMinutes()).padStart(2, '0')
  return `${month} ${day} • ${hours}:${minutes} WIB`
}

/**
 * Returns whole calendar days remaining from local `now` until `isoDate` (`'YYYY-MM-DD'`),
 * negative when the deadline has passed, or `null` when `isoDate` is null/invalid.
 */
export function getDaysUntilDeadline(
  isoDate: string | null | undefined,
  now: Date = new Date(),
): number | null {
  if (!isoDate || !isoDate.trim()) return null

  const target = resolveDate(isoDate)
  if (!target) return null

  const targetUtcDay = Date.UTC(target.getFullYear(), target.getMonth(), target.getDate())
  const todayUtcDay = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate())
  return Math.trunc((targetUtcDay - todayUtcDay) / MS_PER_DAY)
}

export function getCategoryLabel(category: OpportunityCategory): string {
  switch (category) {
    case 'internship':
      return 'Internship'
    case 'competition':
      return 'Competition'
    case 'scholarship':
      return 'Scholarship'
  }
}
