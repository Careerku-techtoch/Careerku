import { describe, expect, it } from 'vitest'
import { deriveActionTasks } from './actions'
import { assessOpportunity } from './assessment'
import type { EvidenceItem, Opportunity, RequirementItem, StudentProfile } from './types'

const FIXED_NOW = new Date('2026-11-29T07:00:00.000Z')

function makeProfile(overrides: Partial<StudentProfile> = {}): StudentProfile {
  return {
    name: 'Sample Student',
    email: 'sample@example.edu',
    university: 'Sample University',
    major: 'Computer Science',
    semester: 5,
    gpa: 3.62,
    claimedSkills: [],
    interests: [],
    evidence: [],
    isSample: true,
    ...overrides,
  }
}

function makeEvidence(overrides: Partial<EvidenceItem> = {}): EvidenceItem {
  return {
    id: 'ev-1',
    type: 'project',
    title: 'Campus Event Portal',
    description: 'Built campus event portal.',
    url: 'https://github.com/example/campus-portal',
    skills: ['React'],
    addedAt: '2026-11-20T00:00:00.000Z',
    ...overrides,
  }
}

function makeReq(id: string, criterion: RequirementItem['criterion']): RequirementItem {
  return {
    id,
    dimension:
      criterion.kind === 'skill'
        ? 'competency'
        : criterion.kind === 'free_text'
          ? 'other'
          : 'formal',
    label: id,
    importance: 'required',
    criterion,
    sourceText: null,
    needsVerification: false,
  }
}

function makeOpportunity(requirementItems: RequirementItem[]): Opportunity {
  return {
    id: 'opp-fe',
    title: 'Frontend Engineering Intern (Sample)',
    organization: 'Nusantara Pay (Sample)',
    orgInitials: 'NP',
    orgAccent: '#2d6b4e',
    category: 'internship',
    typeLabel: 'Internship • Hybrid',
    workMode: 'Hybrid',
    location: 'Jakarta',
    summary: 'Sample opportunity.',
    description: 'Sample description.',
    deadline: '2026-12-31',
    sourceUrl: null,
    sourceName: 'Illustrative sample',
    benefitLabel: null,
    origin: 'sample',
    extractedAt: null,
    sourceText: null,
    requirementItems,
    curatedGuidance: {
      bySkill: {
        'testing (vitest/jest)': {
          why: 'Core to shipping reliable UI components.',
          hint: 'Write component tests with Vitest & React Testing Library.',
        },
        docker: {
          why: 'Used for consistent local dev containers.',
          hint: 'Containerize a small React + API project.',
        },
      },
      portfolioIdeas: [],
    },
  }
}

describe('deriveActionTasks (T1–T4)', () => {
  it('creates competency tasks with right requirementId, kind, and curated guidance (T1)', () => {
    const opp = makeOpportunity([
      makeReq('req-react', { kind: 'skill', skill: 'React', skillKind: 'technical' }),
      makeReq('req-ts', { kind: 'skill', skill: 'TypeScript', skillKind: 'technical' }),
      makeReq('req-test', {
        kind: 'skill',
        skill: 'Testing (Vitest/Jest)',
        skillKind: 'technical',
      }),
      makeReq('req-docker', { kind: 'skill', skill: 'Docker', skillKind: 'technical' }),
      makeReq('req-other', { kind: 'free_text' }),
    ])

    const profile = makeProfile({
      claimedSkills: ['Testing (Vitest/Jest)'],
      evidence: [
        makeEvidence({
          id: 'ev-react',
          skills: ['React'],
          url: 'https://github.com/example/react',
        }),
        makeEvidence({
          id: 'ev-ts',
          skills: ['TypeScript'],
          url: undefined,
        }),
      ],
    })

    const current = assessOpportunity({ opportunity: opp, profile, now: FIXED_NOW })
    const { tasks, blockers } = deriveActionTasks({ opportunity: opp, current, profile })

    expect(blockers).toEqual([])
    expect(tasks.map((t) => [t.requirementId, t.kind, t.state])).toEqual([
      ['req-ts', 'upgrade_evidence', 'open'],
      ['req-test', 'add_evidence', 'open'],
      ['req-docker', 'state_or_learn', 'open'],
    ])

    const vitestTask = tasks.find((t) => t.requirementId === 'req-test')
    expect(vitestTask?.id).toBe('opp-fe:req-test')
    expect(vitestTask?.title).toBe('Add evidence for Testing (Vitest/Jest)')
    expect(vitestTask?.why).toBe('Core to shipping reliable UI components.')
    expect(vitestTask?.hint).toBe('Write component tests with Vitest & React Testing Library.')
  })

  it('places formal does_not_meet in blockers without creating tasks (T2)', () => {
    const opp = makeOpportunity([
      makeReq('req-gpa', { kind: 'min_gpa', value: 3.5 }),
      makeReq('req-sem', { kind: 'semester_range', min: 6, max: 8 }),
    ])
    const profile = makeProfile({ gpa: 3.1, semester: 4 })
    const current = assessOpportunity({ opportunity: opp, profile, now: FIXED_NOW })

    const { tasks, blockers } = deriveActionTasks({ opportunity: opp, current, profile })

    expect(tasks).toEqual([])
    expect(blockers.map((b) => b.requirementId)).toEqual(['req-gpa', 'req-sem'])
  })

  it('creates complete_profile_field tasks for unable_to_assess formal fields (T3)', () => {
    const opp = makeOpportunity([
      makeReq('req-gpa', { kind: 'min_gpa', value: 3.2 }),
      makeReq('req-sem', { kind: 'semester_range', min: 5 }),
      makeReq('req-major', { kind: 'major_in', allowed: ['Computer Science'] }),
    ])
    const incompleteProfile = makeProfile({ gpa: null, semester: null, major: '' })
    const baselineResult = assessOpportunity({
      opportunity: opp,
      profile: incompleteProfile,
      now: FIXED_NOW,
    })

    const initial = deriveActionTasks({
      opportunity: opp,
      current: baselineResult,
      profile: incompleteProfile,
    })
    expect(initial.tasks.map((t) => [t.kind, t.title, t.state])).toEqual([
      ['complete_profile_field', 'Complete profile: GPA', 'open'],
      ['complete_profile_field', 'Complete profile: Semester', 'open'],
      ['complete_profile_field', 'Complete profile: Major', 'open'],
    ])

    // Once GPA is completed against baseline, the GPA task transitions to done
    const completedGpaProfile = makeProfile({ gpa: 3.6, semester: null, major: '' })
    const afterGpaResult = assessOpportunity({
      opportunity: opp,
      profile: completedGpaProfile,
      now: FIXED_NOW,
    })
    const baselineEntries = baselineResult.results.map((r) => ({
      requirementId: r.requirementId,
      status: r.status,
    }))
    const updated = deriveActionTasks({
      opportunity: opp,
      current: afterGpaResult,
      profile: completedGpaProfile,
      baseline: baselineEntries,
    })
    const gpaTask = updated.tasks.find((t) => t.requirementId === 'req-gpa')
    expect(gpaTask?.state).toBe('done')
    expect(updated.tasks.find((t) => t.requirementId === 'req-sem')?.state).toBe('open')
  })

  it('marks baseline task done with first linked evidence id after linked evidence is added (T4)', () => {
    const opp = makeOpportunity([
      makeReq('req-test', {
        kind: 'skill',
        skill: 'Testing (Vitest/Jest)',
        skillKind: 'technical',
      }),
      makeReq('req-docker', { kind: 'skill', skill: 'Docker', skillKind: 'technical' }),
    ])

    const baselineProfile = makeProfile({
      claimedSkills: ['Vitest'],
      evidence: [],
    })
    const baselineAssessment = assessOpportunity({
      opportunity: opp,
      profile: baselineProfile,
      now: FIXED_NOW,
    })
    const baseline = baselineAssessment.results.map((r) => ({
      requirementId: r.requirementId,
      status: r.status,
    }))

    // Add coursework (no link support) + real linked project for Vitest
    const updatedProfile = makeProfile({
      claimedSkills: ['Vitest'],
      evidence: [
        makeEvidence({
          id: 'ev-course',
          type: 'coursework',
          skills: ['Vitest'],
          url: 'https://campus.example.edu/vitest',
        }),
        makeEvidence({
          id: 'ev-linked',
          type: 'project',
          title: 'UI Test Suite',
          skills: ['Vitest'],
          url: 'https://github.com/example/ui-tests',
        }),
      ],
    })
    const current = assessOpportunity({
      opportunity: opp,
      profile: updatedProfile,
      now: FIXED_NOW,
    })

    const { tasks } = deriveActionTasks({
      opportunity: opp,
      current,
      profile: updatedProfile,
      baseline,
    })

    const testTask = tasks.find((t) => t.requirementId === 'req-test')
    expect(testTask?.kind).toBe('add_evidence')
    expect(testTask?.state).toBe('done')
    expect(testTask?.satisfiedByEvidenceId).toBe('ev-linked')

    const dockerTask = tasks.find((t) => t.requirementId === 'req-docker')
    expect(dockerTask?.kind).toBe('state_or_learn')
    expect(dockerTask?.state).toBe('open')
    expect(dockerTask?.satisfiedByEvidenceId).toBeUndefined()
  })
})
