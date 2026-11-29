import { describe, expect, it } from 'vitest'
import { normalizeSkill, SKILL_ALIAS_GROUPS, skillsMatch } from './skills'

describe('normalizeSkill', () => {
  it('trims, lowercases, and collapses internal whitespace', () => {
    expect(normalizeSkill('  React.JS  ')).toBe('react.js')
    expect(normalizeSkill('  Tailwind\t  CSS  ')).toBe('tailwind css')
    expect(normalizeSkill('  Problem-Solving ')).toBe('problem-solving')
  })
})

describe('SKILL_ALIAS_GROUPS', () => {
  it('defines canonical groups with non-empty normalized entries', () => {
    expect(SKILL_ALIAS_GROUPS.length).toBeGreaterThan(0)
    for (const group of SKILL_ALIAS_GROUPS) {
      expect(group.length).toBeGreaterThanOrEqual(2)
      for (const alias of group) {
        expect(normalizeSkill(alias).length).toBeGreaterThan(0)
      }
    }
  })
})

describe('skillsMatch', () => {
  it('rejects false-positive substring matches (S1, S2)', () => {
    expect(skillsMatch('Django', 'Go')).toBe(false)
    expect(skillsMatch('Go', 'Django')).toBe(false)
    expect(skillsMatch('JavaScript', 'Java')).toBe(false)
    expect(skillsMatch('Java', 'JavaScript')).toBe(false)
    expect(skillsMatch('SQL', 'PostgreSQL')).toBe(false)
    expect(skillsMatch('C', 'C++')).toBe(false)
    expect(skillsMatch('Go', 'Google Cloud')).toBe(false)
  })

  it('matches canonical equivalents across alias groups (S3, S11)', () => {
    expect(skillsMatch('ReactJS', 'React')).toBe(true)
    expect(skillsMatch('React.js', '  react ')).toBe(true)
    expect(skillsMatch('Vitest', 'Testing (Vitest/Jest)')).toBe(true)
    expect(skillsMatch('Jest', 'Testing (Vitest/Jest)')).toBe(true)
    expect(skillsMatch('Unit Testing', 'React Testing Library')).toBe(true)
    expect(skillsMatch('TS', 'TypeScript')).toBe(true)
    expect(skillsMatch('NodeJS', 'Node.js')).toBe(true)
    expect(skillsMatch('Node', 'Node.js')).toBe(true)
    expect(skillsMatch('TailwindCSS', 'Tailwind   CSS')).toBe(true)
    expect(skillsMatch('Postgres', 'PostgreSQL')).toBe(true)
    expect(skillsMatch('RESTful API', 'REST API')).toBe(true)
    expect(skillsMatch('Teamwork', 'Team Communication')).toBe(true)
    expect(skillsMatch('Problem-Solving', 'Problem Solving')).toBe(true)
  })

  it('matches identical non-aliased skills after normalization', () => {
    expect(skillsMatch('Docker', '  docker  ')).toBe(true)
    expect(skillsMatch('Python', 'Go')).toBe(false)
  })

  it('returns false for empty or whitespace-only inputs', () => {
    expect(skillsMatch('', '')).toBe(false)
    expect(skillsMatch('   ', '   ')).toBe(false)
    expect(skillsMatch('React', '   ')).toBe(false)
  })
})
