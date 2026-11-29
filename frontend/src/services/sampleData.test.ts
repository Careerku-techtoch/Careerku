import { describe, expect, it } from 'vitest'
import { assessOpportunity } from '@/domain/assessment'
import { opportunitySchema, studentProfileSchema } from '@/domain/schemas'
import { normalizeSkill } from '@/domain/skills'
import { diffEntries, toSnapshotEntries } from '@/domain/snapshots'
import {
  createInitialTrackedApplications,
  createSampleOpportunities,
  DEFAULT_STUDENT_PROFILE,
  MOCK_OPPORTUNITIES,
  SAMPLE_OPPORTUNITIES,
  SAMPLE_STUDENT_PROFILE,
  SUGGESTED_SKILLS,
} from './index'
import { SUGGESTED_SKILLS as legacySuggestedSkills } from './mockData'

const now = new Date(2026, 11, 28, 23, 30)

describe('sample data', () => {
  it('provides a valid sample profile with its original claims and sample evidence', () => {
    expect(studentProfileSchema.parse(SAMPLE_STUDENT_PROFILE)).toStrictEqual(SAMPLE_STUDENT_PROFILE)
    expect(SAMPLE_STUDENT_PROFILE).toMatchObject({
      name: 'Sample Student',
      email: 'sample.student@example.edu',
      major: 'Computer Science',
      semester: 5,
      gpa: 3.62,
      isSample: true,
      claimedSkills: DEFAULT_STUDENT_PROFILE.skills,
    })

    const experiences = SAMPLE_STUDENT_PROFILE.evidence.filter(({ type }) => type === 'experience')
    expect(experiences.map(({ title }) => title)).toEqual(
      DEFAULT_STUDENT_PROFILE.experiences.map(({ role, organization }) => `${role}, ${organization}`),
    )
    expect(SAMPLE_STUDENT_PROFILE.evidence).toContainEqual(
      expect.objectContaining({
        type: 'project',
        url: expect.stringMatching(/^https:\/\/example\.com\/sample\//),
      }),
    )
  })

  it('exposes the four original roles as valid, clearly labelled sample internships', () => {
    const legacyInternships = MOCK_OPPORTUNITIES.filter(({ category }) => category === 'internship')

    expect(SAMPLE_OPPORTUNITIES).toHaveLength(4)
    expect(SAMPLE_OPPORTUNITIES.map(({ title }) => title)).toEqual(
      legacyInternships.map(({ title }) => title),
    )
    expect(new Set(SAMPLE_OPPORTUNITIES.map(({ organization }) => organization)).size).toBe(4)

    for (const opportunity of SAMPLE_OPPORTUNITIES) {
      expect(opportunitySchema.parse(opportunity)).toStrictEqual(opportunity)
      expect(opportunity).toMatchObject({
        category: 'internship',
        organization: expect.stringMatching(/ \(Sample\)$/),
        origin: 'sample',
        sourceName: 'Illustrative sample',
        sourceUrl: null,
        sourceText: null,
        extractedAt: null,
      })
      expect(JSON.stringify(opportunity)).not.toMatch(/GoTo Financial|Traveloka|Bank Mandiri|Tokopedia/i)
      const legacyFields = ['verifiedAt', 'defaultDocuments', 'cvHighlights', 'motivationLetterPrompts']
      for (const legacyField of legacyFields) {
        expect(opportunity).not.toHaveProperty(legacyField)
      }
    }
  })

  it('converts legacy requirements and guidance for every role', () => {
    for (const opportunity of SAMPLE_OPPORTUNITIES) {
      const legacy = MOCK_OPPORTUNITIES.find(({ title }) => title === opportunity.title)
      if (!legacy?.aiImprovementMeta) throw new Error(`Missing legacy fixture for ${opportunity.title}`)
      const { curatedGuidance, requirementItems } = opportunity
      if (!curatedGuidance) throw new Error(`Missing curated guidance for ${opportunity.title}`)

      const { requirements, aiImprovementMeta } = legacy
      expect(requirementItems.map(({ criterion }) => criterion)).toEqual([
        { kind: 'min_gpa', value: requirements.minGpa },
        { kind: 'semester_range', min: requirements.minSemester, max: requirements.maxSemester },
        { kind: 'major_in', allowed: requirements.allowedMajors },
        ...requirements.technicalSkills.map((skill) => ({ kind: 'skill', skill, skillKind: 'technical' })),
        ...requirements.softSkills.map((skill) => ({ kind: 'skill', skill, skillKind: 'soft' })),
        ...requirements.otherRequirements.map(() => ({ kind: 'free_text' })),
      ])
      const otherLabels = requirementItems
        .filter(({ dimension }) => dimension === 'other')
        .map(({ label }) => label)
      expect(otherLabels).toEqual(requirements.otherRequirements)
      for (const item of requirementItems) {
        expect(item).toMatchObject({ sourceText: null, needsVerification: false })
      }

      expect(Object.keys(curatedGuidance.bySkill)).toEqual(
        aiImprovementMeta.prioritySkills.map(({ skill }) => normalizeSkill(skill)),
      )
      expect(curatedGuidance.portfolioIdeas.map(({ id: _id, ...idea }) => idea)).toEqual(
        aiImprovementMeta.portfolioIdeas.map(({ id: _id, ...idea }) => idea),
      )
    }

    expect(SAMPLE_OPPORTUNITIES[0].curatedGuidance?.bySkill['testing (vitest/jest)']).toEqual({
      why: 'Large engineering teams require unit and component test coverage before merging production PRs.',
      hint: 'Practice React Testing Library + Vitest to test user interactions, forms, and API mocks.',
    })
  })

  it('calculates future deadlines from the local calendar across a year boundary', () => {
    const opportunities = createSampleOpportunities(now)

    expect(opportunities.map(({ deadline }) => deadline)).toEqual([
      '2027-01-13',
      '2027-01-06',
      '2027-01-18',
      '2027-01-26',
    ])
    expect(now).toEqual(new Date(2026, 11, 28, 23, 30))
  })

  it('recomputes deadlines while preserving unique requirement IDs and snapshot comparisons', () => {
    const opportunities = createSampleOpportunities(now)
    const nextDay = new Date(2026, 11, 29, 23, 30)
    const nextOpportunities = createSampleOpportunities(nextDay)
    const ids = opportunities.flatMap(({ requirementItems }) => requirementItems.map(({ id }) => id))

    expect(new Set(ids).size).toBe(ids.length)
    for (const [index, opportunity] of opportunities.entries()) {
      const nextOpportunity = nextOpportunities[index]
      if (!opportunity.deadline || !nextOpportunity.deadline) throw new Error('Missing sample deadline')

      expect(nextOpportunity.id).toBe(opportunity.id)
      expect(nextOpportunity.deadline > opportunity.deadline).toBe(true)
      expect(nextOpportunity.requirementItems).toEqual(opportunity.requirementItems)

      const profile = SAMPLE_STUDENT_PROFILE
      const previous = toSnapshotEntries(assessOpportunity({ opportunity, profile, now }))
      const current = toSnapshotEntries(
        assessOpportunity({ opportunity: nextOpportunity, profile, now: nextDay }),
      )
      expect(current).toEqual(previous)
      expect(diffEntries(previous, current)).toEqual([])
    }
  })

  it('preserves the legacy profile, opportunities, Tracker seed, and skill suggestions', () => {
    expect(DEFAULT_STUDENT_PROFILE.name).toBe('Raka Pratama')
    expect(MOCK_OPPORTUNITIES).toHaveLength(9)
    expect(createInitialTrackedApplications().map(({ opportunityId }) => opportunityId)).toEqual([
      'opp-goto-fe',
      'opp-beasiswa-bi',
      'opp-gemastik-rpl',
    ])
    expect(legacySuggestedSkills).toBe(SUGGESTED_SKILLS)
    expect(SUGGESTED_SKILLS).toHaveLength(14)
  })
})

describe('sample assessment', () => {
  it.each([
    ['React', 'supported'],
    ['REST API', 'partial'],
    ['Git', 'evidence_needed'],
    ['Testing (Vitest/Jest)', 'not_stated'],
  ])('assesses %s as %s in the sample frontend internship', (skill, status) => {
    const [opportunity] = SAMPLE_OPPORTUNITIES
    const { results } = assessOpportunity({ opportunity, profile: SAMPLE_STUDENT_PROFILE, now })
    const requirement = opportunity.requirementItems.find(
      ({ criterion }) => criterion.kind === 'skill' && criterion.skill === skill,
    )

    expect(results.find(({ requirementId }) => requirementId === requirement?.id)?.status).toBe(status)
  })
})
