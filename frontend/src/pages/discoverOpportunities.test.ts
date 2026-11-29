import { describe, expect, it } from 'vitest'
import { assessOpportunity } from '@/domain/assessment'
import type { AssessmentResult, Opportunity, RequirementItem, StudentProfile } from '@/domain/types'
import { createSampleOpportunities, SAMPLE_STUDENT_PROFILE } from '@/services/sampleData'
import { filterDiscoverCatalog, getDiscoverCatalog } from './discoverOpportunities'
import type { DiscoverFilters } from './discoverOpportunities'

const now = new Date('2026-11-29T12:00:00')
const sample = createSampleOpportunities(now)[0]
const profile: StudentProfile = {
  ...SAMPLE_STUDENT_PROFILE,
  gpa: 3.5,
  semester: null,
  claimedSkills: [],
  evidence: [{
    id: 'project',
    type: 'project',
    title: 'Sample project',
    description: 'Sample portfolio project.',
    skills: ['Git', 'React'],
    url: 'https://example.com/project',
    addedAt: '2026-11-29T10:00:00Z',
  }, {
    id: 'coursework',
    type: 'coursework',
    title: 'Sample coursework',
    description: 'Example class assignment.',
    skills: ['SQL'],
    addedAt: '2026-11-29T10:00:00Z',
  }],
}

const defaults = { importance: 'required', needsVerification: false, sourceText: null } as const
const minGpa: RequirementItem = {
  ...defaults, id: 'min-gpa', label: 'Minimum GPA', dimension: 'formal', criterion: { kind: 'min_gpa', value: 3 },
}
const semester: RequirementItem = {
  ...defaults, id: 'semester', label: 'Active semester', dimension: 'formal', criterion: { kind: 'semester_range', min: 4 },
}
const other: RequirementItem = {
  ...defaults, id: 'other', label: 'Availability', dimension: 'other', criterion: { kind: 'free_text' },
}

function skill(label: string): RequirementItem {
  return {
    ...defaults, id: label.toLowerCase(), label, dimension: 'competency',
    criterion: { kind: 'skill', skill: label, skillKind: 'technical' },
  }
}

function opportunity(id: string, requirementItems: RequirementItem[], overrides: Partial<Opportunity> = {}): Opportunity {
  return {
    ...sample,
    id,
    title: 'Engineering intern',
    summary: 'Work with the product team.',
    deadline: null,
    requirementItems,
    ...overrides,
  }
}

function assess(opportunities: readonly Opportunity[]) {
  return Object.fromEntries(opportunities.map((opportunity) => [
    opportunity.id, assessOpportunity({ opportunity, profile, now }),
  ]))
}

function visible(
  opportunities: Opportunity[],
  filters: Partial<DiscoverFilters> = {},
  assessments: Record<string, AssessmentResult> = assess(opportunities),
) {
  const { entries } = getDiscoverCatalog(opportunities, assessments)
  return filterDiscoverCatalog(entries, { query: '', formalEligibility: 'all', sortBy: 'deadline', ...filters })
}

const ids = (rows: ReturnType<typeof visible>) => rows.map(({ opportunity }) => opportunity.id)

describe('Discover catalog', () => {
  const meets = opportunity('meets', [minGpa])
  const mixed = opportunity('mixed', [{ ...minGpa, criterion: { kind: 'min_gpa', value: 3.8 } }, semester])
  const manualReview = opportunity('manual-review', [other])
  const unassessed = opportunity('unassessed', [minGpa])

  it.each([
    ['all', ['meets', 'mixed', 'manual-review', 'unassessed']],
    ['meets-all', ['meets']],
    ['has-unmet', ['mixed']],
    ['unable-to-assess', ['mixed']],
  ] as const)('applies the %s formal filter using engine results', (formalEligibility, expected) => {
    const opportunities = [meets, mixed, manualReview, unassessed]
    const assessments = assess([meets, mixed, manualReview])

    expect(ids(visible(opportunities, { formalEligibility }, assessments))).toEqual(expected)
  })

  it('treats a mismatched assessment as unavailable', () => {
    const assessments = { [unassessed.id]: assess([meets]).meets }

    expect(visible([unassessed], {}, assessments)[0]).toMatchObject({
      assessment: undefined, supportedCount: undefined,
    })
    expect(visible([unassessed], { formalEligibility: 'meets-all' }, assessments)).toEqual([])
  })

  it('sorts deadlines chronologically, places null last and preserves store order for ties', () => {
    const rows = [
      opportunity('without-date', []),
      opportunity('earliest-first', [], { deadline: '2026-12-03' }),
      opportunity('later', [], { deadline: '2026-12-09' }),
      opportunity('earliest-second', [], { deadline: '2026-12-03' }),
    ]

    expect(ids(visible(rows))).toEqual(['earliest-first', 'earliest-second', 'later', 'without-date'])
    expect(rows.map(({ id }) => id)).toEqual(['without-date', 'earliest-first', 'later', 'earliest-second'])
  })

  it('sorts by the displayed supported count, uses deadline for ties, and puts missing assessments after zero', () => {
    const rows = [
      opportunity('missing', [skill('Git')], { deadline: '2026-12-01' }),
      opportunity('one-no-date', [skill('Git')]),
      opportunity('partial-and-formal', [skill('SQL'), minGpa], { deadline: '2026-12-02' }),
      opportunity('two', [skill('Git'), skill('React')], { deadline: '2026-12-08' }),
      opportunity('one-with-date', [skill('React')], { deadline: '2026-12-04' }),
    ]
    const ordered = visible(rows, { sortBy: 'most-supported' }, assess(rows.slice(1)))

    expect(ordered.map(({ opportunity, supportedCount }) => [opportunity.id, supportedCount])).toEqual([
      ['two', 2], ['one-with-date', 1], ['one-no-date', 1], ['partial-and-formal', 0], ['missing', undefined],
    ])
  })

  it('counts opportunities needing assessment or manual review once and counts only extracted origins', () => {
    const rows = [
      meets,
      opportunity('both-review-types', [semester, other], { origin: 'extracted' }),
      opportunity('fixture', [other], { origin: 'fixture' }),
      unassessed,
    ]

    expect(getDiscoverCatalog(rows, assess(rows.slice(0, 3)))).toMatchObject({ total: 4, needsReview: 2, extracted: 1 })
  })

  it('searches text or exact normalized skill aliases and combines the search with formal eligibility', () => {
    const rows = [
      opportunity('web', [minGpa, skill('React')]),
      opportunity('mobile', [skill('React Native')], { title: 'Mobile engineering' }),
    ]

    expect(ids(visible(rows, { query: '  ENGINEERING ' }))).toEqual(['web', 'mobile'])
    expect(ids(visible(rows, { query: 'ReactJS', formalEligibility: 'meets-all' }))).toEqual(['web'])
    expect(ids(visible(rows, { query: 'React' }))).toEqual(['web'])
    expect(visible(rows, { query: 'no results' })).toEqual([])
  })

  it('handles a catalog with no opportunities', () => {
    expect(getDiscoverCatalog([], {})).toEqual({ entries: [], total: 0, needsReview: 0, extracted: 0 })
    expect(visible([])).toEqual([])
  })
})
