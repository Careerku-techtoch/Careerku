import { describe, expect, expectTypeOf, it } from 'vitest'
import type { z } from 'zod'
import {
  actionPlanSchema,
  assessmentSnapshotSchema,
  evidenceItemSchema,
  extractionPayloadSchema,
  opportunitySchema,
  requirementItemSchema,
  studentProfileSchema,
} from './schemas'
import type {
  ActionPlan,
  AssessmentSnapshot,
  EvidenceItem,
  Opportunity,
  RequirementItem,
  StudentProfile,
} from './types'

const extractedAt = '2026-11-29T07:00:00.000Z'

const extractedRequirement = {
  dimension: 'formal',
  label: 'Minimum GPA of 3.0',
  importance: 'required',
  criterion: { kind: 'min_gpa', value: 3.0 },
  sourceText: 'Applicants must have a minimum GPA of 3.0.',
  needsVerification: false,
} satisfies Omit<RequirementItem, 'id'>

const requirement: RequirementItem = { id: 'req-0', ...extractedRequirement, sourceText: null }

const extractionResponse = {
  success: true,
  data: {
    title: 'Frontend Intern',
    organization: 'Nusantara Pay (Sample)',
    location: 'Jakarta',
    workMode: 'Hybrid',
    deadline: '2026-12-31',
    summary: 'An internship on the frontend team.',
    description: 'Build and test frontend features.',
    benefitLabel: 'Mentorship',
    requirementItems: [extractedRequirement],
  },
  meta: { model: 'sample-model', extractedAt, inputKind: 'text' },
}

const opportunity: Opportunity = {
  ...extractionResponse.data,
  id: 'opp-frontend',
  orgInitials: 'NP',
  orgAccent: '#2d6b4e',
  category: 'internship',
  workMode: null,
  typeLabel: 'Internship',
  location: null,
  sourceUrl: null,
  sourceName: 'Illustrative sample',
  benefitLabel: null,
  origin: 'sample',
  extractedAt: null,
  sourceText: null,
  requirementItems: [requirement],
}

const evidence: EvidenceItem = {
  id: 'ev-react',
  type: 'project',
  title: 'Campus Event Portal',
  description: 'Built a campus event portal.',
  skills: ['React'],
  addedAt: extractedAt,
}

const profile: StudentProfile = {
  name: 'Sample Student',
  email: 'sample@example.edu',
  university: 'Sample University',
  major: '',
  semester: null,
  gpa: null,
  claimedSkills: ['React'],
  interests: [],
  evidence: [evidence],
  isSample: true,
}

const actionPlan: ActionPlan = {
  opportunityId: opportunity.id,
  startedAt: extractedAt,
  baselineSnapshotId: 'snapshot-0',
}

const snapshot: AssessmentSnapshot = {
  id: actionPlan.baselineSnapshotId,
  opportunityId: opportunity.id,
  at: extractedAt,
  label: 'baseline',
  entries: [
    { requirementId: requirement.id, status: 'meets' },
    { requirementId: 'req-react', status: 'evidence_needed' },
  ],
}

it('keeps parsed domain shapes aligned with the explicit TypeScript types', () => {
  expectTypeOf<z.output<typeof requirementItemSchema>>().toEqualTypeOf<RequirementItem>()
  expectTypeOf<z.output<typeof opportunitySchema>>().toEqualTypeOf<Opportunity>()
  expectTypeOf<z.output<typeof evidenceItemSchema>>().toEqualTypeOf<EvidenceItem>()
  expectTypeOf<z.output<typeof studentProfileSchema>>().toEqualTypeOf<StudentProfile>()
  expectTypeOf<z.output<typeof actionPlanSchema>>().toEqualTypeOf<ActionPlan>()
  expectTypeOf<z.output<typeof assessmentSnapshotSchema>>().toEqualTypeOf<AssessmentSnapshot>()
  expectTypeOf<
    z.output<typeof extractionPayloadSchema>['data']['requirementItems'][number]
  >().toEqualTypeOf<Omit<RequirementItem, 'id'>>()
})

describe('requirementItemSchema', () => {
  it.each<[RequirementItem['dimension'], RequirementItem['criterion']]>([
    ['formal', { kind: 'min_gpa', value: 3.0 }],
    ['formal', { kind: 'semester_range', min: 5 }],
    ['formal', { kind: 'semester_range', min: 5, max: 8 }],
    ['formal', { kind: 'major_in', allowed: ['Informatics'] }],
    ['competency', { kind: 'skill', skill: 'React', skillKind: 'technical' }],
    ['competency', { kind: 'skill', skill: 'Teamwork', skillKind: 'soft' }],
    ['other', { kind: 'free_text' }],
  ])('accepts %s with criterion %o', (dimension, criterion) => {
    const item = { ...requirement, dimension, criterion }

    expect(requirementItemSchema.parse(item)).toEqual(item)
  })

  it('requires an ID for a persisted requirement', () => {
    expect(requirementItemSchema.safeParse(extractedRequirement).success).toBe(false)
  })

  it.each([
    ['unknown kind', { kind: 'language' }],
    ['missing GPA value', { kind: 'min_gpa' }],
    ['non-numeric semester max', { kind: 'semester_range', min: 5, max: '8' }],
    ['unknown skill kind', { kind: 'skill', skill: 'React', skillKind: 'general' }],
  ])('rejects a criterion with %s', (_description, criterion) => {
    expect(requirementItemSchema.safeParse({ ...requirement, criterion }).success).toBe(false)
  })

  it.each([
    ['competency', { kind: 'min_gpa', value: 3.0 }],
    ['other', { kind: 'skill', skill: 'React', skillKind: 'technical' }],
    ['formal', { kind: 'free_text' }],
  ])('rejects switching a requirement to %s while keeping criterion %o (T-307)', (dimension, criterion) => {
    expect(requirementItemSchema.safeParse({ ...requirement, dimension, criterion })).toMatchObject({
      success: false,
      error: { issues: [{ path: ['dimension'] }] },
    })
  })
})

describe('opportunitySchema', () => {
  it('accepts a sample opportunity with nullable fields and omitted curated guidance', () => {
    expect(opportunitySchema.parse(opportunity)).toEqual(opportunity)
  })

  it('accepts a null deadline and validates nested curated guidance when present', () => {
    const withGuidance: Opportunity = {
      ...opportunity,
      deadline: null,
      curatedGuidance: {
        bySkill: { react: { why: 'The team uses React.', hint: 'Build an accessible form.' } },
        portfolioIdeas: [
          {
            id: 'idea-0',
            title: 'Event signup',
            description: 'Build an event signup form.',
            estimatedDuration: '2 hours',
            targetSkills: ['React'],
            deliverable: 'Public demo',
          },
        ],
      },
    }

    expect(opportunitySchema.parse(withGuidance)).toEqual(withGuidance)
    expect(opportunitySchema.safeParse({
      ...withGuidance,
      curatedGuidance: { ...withGuidance.curatedGuidance, bySkill: { react: { why: 'React.' } } },
    }).success).toBe(false)
  })

  it.each([
    ['category', 'scholarship'],
    ['origin', 'verified'],
    ['workMode', 'Office'],
    ['deadline', '2026-12-31T00:00:00Z'],
    ['extractedAt', 'yesterday'],
  ])('rejects an invalid %s', (field, value) => {
    expect(opportunitySchema.safeParse({ ...opportunity, [field]: value }).success).toBe(false)
  })
})

describe('evidenceItemSchema and studentProfileSchema', () => {
  it('accepts evidence with an omitted URL or an invalid URL string (S8)', () => {
    const withInvalidUrl = { ...evidence, url: 'not a url' }

    expect(evidenceItemSchema.parse(evidence)).toEqual(evidence)
    expect(evidenceItemSchema.parse(withInvalidUrl)).toEqual(withInvalidUrl)
  })

  it('rejects unsupported evidence types and non-string URLs', () => {
    expect(evidenceItemSchema.safeParse({ ...evidence, type: 'reference' }).success).toBe(false)
    expect(evidenceItemSchema.safeParse({ ...evidence, url: null }).success).toBe(false)
  })

  it('accepts profiles with empty or populated assessment fields', () => {
    const populated = { ...profile, major: 'Informatics', semester: 5, gpa: 3.5 }

    expect(studentProfileSchema.parse(profile)).toEqual(profile)
    expect(studentProfileSchema.parse(populated)).toEqual(populated)
  })

  it('requires nullable fields to be present and validates nested evidence', () => {
    const { semester: _semester, ...withoutSemester } = profile

    expect(studentProfileSchema.safeParse(withoutSemester).success).toBe(false)
    expect(studentProfileSchema.safeParse({ ...profile, gpa: '3.5' }).success).toBe(false)
    expect(studentProfileSchema.safeParse({
      ...profile,
      evidence: [{ ...evidence, skills: [1] }],
    }).success).toBe(false)
  })
})

describe('actionPlanSchema and assessmentSnapshotSchema', () => {
  it('accepts an action plan and requires its baseline snapshot ID', () => {
    const { baselineSnapshotId: _baselineSnapshotId, ...withoutBaselineId } = actionPlan

    expect(actionPlanSchema.parse(actionPlan)).toEqual(actionPlan)
    expect(actionPlanSchema.safeParse(withoutBaselineId).success).toBe(false)
  })

  it('accepts baseline and reassessment snapshots', () => {
    const reassessment: AssessmentSnapshot = { ...snapshot, label: 'reassessment', entries: [] }

    expect(assessmentSnapshotSchema.parse(snapshot)).toEqual(snapshot)
    expect(assessmentSnapshotSchema.parse(reassessment)).toEqual(reassessment)
  })

  it('rejects an unknown snapshot label or requirement status', () => {
    expect(assessmentSnapshotSchema.safeParse({ ...snapshot, label: 'draft' }).success).toBe(false)
    expect(assessmentSnapshotSchema.safeParse({
      ...snapshot,
      entries: [{ requirementId: requirement.id, status: 'improved' }],
    }).success).toBe(false)
  })
})

describe('extractionPayloadSchema', () => {
  it('accepts the Appendix A success response with requirements that have no server ID (Z1)', () => {
    expect(extractionPayloadSchema.parse(extractionResponse)).toEqual(extractionResponse)
  })

  it('rejects a payload without requirementItems (Z1)', () => {
    const { requirementItems: _requirementItems, ...data } = extractionResponse.data

    expect(extractionPayloadSchema.safeParse({ ...extractionResponse, data })).toMatchObject({
      success: false,
      error: { issues: [{ path: ['data', 'requirementItems'] }] },
    })
  })

  it('rejects a malformed deadline (Z1)', () => {
    expect(extractionPayloadSchema.safeParse({
      ...extractionResponse,
      data: { ...extractionResponse.data, deadline: '31/12/2026' },
    })).toMatchObject({ success: false, error: { issues: [{ path: ['data', 'deadline'] }] } })
  })

  it('rejects an unknown requirement dimension (Z1)', () => {
    expect(extractionPayloadSchema.safeParse({
      ...extractionResponse,
      data: {
        ...extractionResponse.data,
        requirementItems: [{ ...extractedRequirement, dimension: 'eligibility' }],
      },
    })).toMatchObject({
      success: false,
      error: { issues: [{ path: ['data', 'requirementItems', 0, 'dimension'] }] },
    })
  })

  it('rejects a known dimension paired with a criterion from another dimension (T-307)', () => {
    expect(extractionPayloadSchema.safeParse({
      ...extractionResponse,
      data: {
        ...extractionResponse.data,
        requirementItems: [{ ...extractedRequirement, dimension: 'competency' }],
      },
    })).toMatchObject({
      success: false,
      error: { issues: [{ path: ['data', 'requirementItems', 0, 'dimension'] }] },
    })
  })

  it('rejects a server-supplied requirement ID', () => {
    expect(extractionPayloadSchema.safeParse({
      ...extractionResponse,
      data: {
        ...extractionResponse.data,
        requirementItems: [{ ...extractedRequirement, id: 'req-from-server' }],
      },
    }).success).toBe(false)
  })

  it('accepts nullable extraction fields and image metadata with an ISO offset', () => {
    const response = {
      ...extractionResponse,
      data: {
        ...extractionResponse.data,
        location: null,
        workMode: null,
        deadline: null,
        benefitLabel: null,
        requirementItems: [
          { ...extractedRequirement, sourceText: null, needsVerification: true },
        ],
      },
      meta: { model: 'sample-model', extractedAt: '2026-11-29T14:00:00+07:00', inputKind: 'image' },
    }

    expect(extractionPayloadSchema.parse(response)).toEqual(response)
  })

  it('requires valid success response metadata', () => {
    expect(extractionPayloadSchema.safeParse({ ...extractionResponse, meta: undefined }).success).toBe(false)
    expect(extractionPayloadSchema.safeParse({
      ...extractionResponse,
      meta: { ...extractionResponse.meta, extractedAt: '2026-11-29' },
    }).success).toBe(false)
    expect(extractionPayloadSchema.safeParse({ success: false, message: 'Extraction failed' }).success).toBe(false)
  })
})
