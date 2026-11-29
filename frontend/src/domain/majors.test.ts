import { describe, expect, it } from 'vitest'
import {
  hasMajorWildcard,
  MAJOR_ALIAS_GROUPS,
  majorMatches,
  normalizeMajor,
} from './majors'

describe('normalizeMajor', () => {
  it('trims, lowercases, and collapses whitespace', () => {
    expect(normalizeMajor('  Computer   Science  ')).toBe('computer science')
    expect(normalizeMajor('\tTeknik\tInformatika ')).toBe('teknik informatika')
  })
})

describe('MAJOR_ALIAS_GROUPS', () => {
  it('defines canonical groups with valid aliases', () => {
    expect(MAJOR_ALIAS_GROUPS.length).toBeGreaterThan(0)
    for (const group of MAJOR_ALIAS_GROUPS) {
      expect(group.length).toBeGreaterThanOrEqual(2)
      for (const alias of group) {
        expect(normalizeMajor(alias).length).toBeGreaterThan(0)
      }
    }
  })
})

describe('hasMajorWildcard', () => {
  it('detects wildcard entries case-insensitively', () => {
    expect(hasMajorWildcard(['All Majors'])).toBe(true)
    expect(hasMajorWildcard(['  Semua   Jurusan '])).toBe(true)
    expect(hasMajorWildcard(['Computer Science', 'Informatics'])).toBe(false)
    expect(hasMajorWildcard([])).toBe(false)
  })
})

describe('majorMatches', () => {
  it('matches across major alias groups (F6)', () => {
    expect(majorMatches('Informatika', ['Informatics'])).toBe(true)
    expect(majorMatches('Teknik Informatika', ['Informatics'])).toBe(true)
    expect(majorMatches('Ilmu Komputer', ['Computer Science'])).toBe(true)
    expect(majorMatches('Sistem Informasi', ['Information Systems'])).toBe(true)
  })

  it('rejects non-matching majors (F8) and avoids substring matches', () => {
    expect(majorMatches('Mechanical Engineering', ['Computer Science'])).toBe(false)
    expect(majorMatches('Computer Science', ['Computer Science and Electronics'])).toBe(false)
    expect(majorMatches('Computer Science and Electronics', ['Computer Science'])).toBe(false)
  })

  it('allows empty student major only when wildcard is present (F9)', () => {
    expect(majorMatches('', ['All Majors'])).toBe(true)
    expect(majorMatches('', ['  Semua   Jurusan '])).toBe(true)
    expect(majorMatches('', ['Computer Science'])).toBe(false)
    expect(majorMatches('   ', ['Informatics'])).toBe(false)
  })

  it('matches exact non-aliased majors and rejects empty allowed lists', () => {
    expect(majorMatches('Data Science', ['  data   science  '])).toBe(true)
    expect(majorMatches('Computer Science', [])).toBe(false)
  })
})
