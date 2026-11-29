import { describe, expect, it } from 'vitest'
import { assessOpportunity } from './assessment'
import type { EvidenceItem, Opportunity, RequirementItem, StudentProfile } from './types'

const FIXED_NOW = new Date('2026-11-29T06:00:00.000Z')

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

function makeOpportunity(requirementItems: RequirementItem[]): Opportunity {
  return {
    id: 'opp-sample',
    title: 'Frontend Engineering Intern (Sample)',
    organization: 'Nusantara Pay (Sample)',
    orgInitials: 'NP',
    orgAccent: '#2d6b4e',
    category: 'internship',
    typeLabel: 'Internship • Hybrid',
    workMode: 'Hybrid',
    location: 'Jakarta',
    summary: 'Sample opportunity for unit testing.',
    description: 'Sample description.',
    deadline: '2026-12-31',
    sourceUrl: null,
    sourceName: 'Illustrative sample',
    benefitLabel: null,
    origin: 'sample',
    extractedAt: null,
    sourceText: null,
    requirementItems,
  }
}

function makeReq(
  id: string,
  criterion: RequirementItem['criterion'],
  dimension: RequirementItem['dimension'] = criterion.kind === 'skill'
    ? 'competency'
    : criterion.kind === 'free_text'
      ? 'other'
      : 'formal',
): RequirementItem {
  return {
    id,
    dimension,
    label: id,
    importance: 'required',
    criterion,
    sourceText: null,
    needsVerification: false,
  }
}

describe('assessOpportunity — Formal Eligibility (F1–F9)', () => {
  it('evaluates min_gpa for meets, does_not_meet, and null (F1, F2, F3)', () => {
    const opp = makeOpportunity([makeReq('req-gpa', { kind: 'min_gpa', value: 3.2 })])

    const f1 = assessOpportunity({
      opportunity: opp,
      profile: makeProfile({ gpa: 3.62 }),
      now: FIXED_NOW,
    })
    expect(f1.results[0].status).toBe('meets')
    expect(f1.results[0].reason).toContain('3.62')
    expect(f1.results[0].reason).toContain('3.20')

    const f2 = assessOpportunity({
      opportunity: opp,
      profile: makeProfile({ gpa: 3.0 }),
      now: FIXED_NOW,
    })
    expect(f2.results[0].status).toBe('does_not_meet')
    expect(f2.results[0].reason).toContain('3.00')
    expect(f2.results[0].reason).toContain('3.20')

    const f3 = assessOpportunity({
      opportunity: opp,
      profile: makeProfile({ gpa: null }),
      now: FIXED_NOW,
    })
    expect(f3.results[0].status).toBe('unable_to_assess')
    expect(f3.results[0].reason.toLowerCase()).toContain('gpa')
  })

  it('evaluates semester_range for out-of-range, in-range, open-max, and null (F4, F5)', () => {
    const boundedOpp = makeOpportunity([
      makeReq('req-sem', { kind: 'semester_range', min: 5, max: 8 }),
    ])
    const openMaxOpp = makeOpportunity([makeReq('req-sem', { kind: 'semester_range', min: 5 })])

    const sem4 = assessOpportunity({
      opportunity: boundedOpp,
      profile: makeProfile({ semester: 4 }),
      now: FIXED_NOW,
    })
    expect(sem4.results[0].status).toBe('does_not_meet')
    expect(sem4.results[0].reason).toContain('4')

    const sem9 = assessOpportunity({
      opportunity: boundedOpp,
      profile: makeProfile({ semester: 9 }),
      now: FIXED_NOW,
    })
    expect(sem9.results[0].status).toBe('does_not_meet')
    expect(sem9.results[0].reason).toContain('9')

    const sem6Open = assessOpportunity({
      opportunity: openMaxOpp,
      profile: makeProfile({ semester: 6 }),
      now: FIXED_NOW,
    })
    expect(sem6Open.results[0].status).toBe('meets')
    expect(sem6Open.results[0].reason).toContain('6')

    const semNull = assessOpportunity({
      opportunity: boundedOpp,
      profile: makeProfile({ semester: null }),
      now: FIXED_NOW,
    })
    expect(semNull.results[0].status).toBe('unable_to_assess')
    expect(semNull.results[0].reason.toLowerCase()).toContain('semester')
  })

  it('evaluates major_in for aliases, empty, mismatch, and wildcard (F6, F7, F8, F9)', () => {
    const informaticsOpp = makeOpportunity([
      makeReq('req-major', { kind: 'major_in', allowed: ['Informatics'] }),
    ])
    const csOpp = makeOpportunity([
      makeReq('req-major', { kind: 'major_in', allowed: ['Computer Science'] }),
    ])
    const allMajorsOpp = makeOpportunity([
      makeReq('req-major', { kind: 'major_in', allowed: ['All Majors'] }),
    ])

    const f6 = assessOpportunity({
      opportunity: informaticsOpp,
      profile: makeProfile({ major: 'Informatika' }),
      now: FIXED_NOW,
    })
    expect(f6.results[0].status).toBe('meets')
    expect(f6.results[0].reason).toContain('Informatika')

    const f7 = assessOpportunity({
      opportunity: csOpp,
      profile: makeProfile({ major: '' }),
      now: FIXED_NOW,
    })
    expect(f7.results[0].status).toBe('unable_to_assess')

    const f8 = assessOpportunity({
      opportunity: csOpp,
      profile: makeProfile({ major: 'Mechanical Engineering' }),
      now: FIXED_NOW,
    })
    expect(f8.results[0].status).toBe('does_not_meet')
    expect(f8.results[0].reason).toContain('Mechanical Engineering')

    const f9 = assessOpportunity({
      opportunity: allMajorsOpp,
      profile: makeProfile({ major: '' }),
      now: FIXED_NOW,
    })
    expect(f9.results[0].status).toBe('meets')
  })
})

describe('assessOpportunity — Competency & Evidence Sufficiency (S1–S11)', () => {
  it('prevents substring skill matching (S1, S2)', () => {
    const goOpp = makeOpportunity([
      makeReq('req-go', { kind: 'skill', skill: 'Go', skillKind: 'technical' }),
    ])
    const s1 = assessOpportunity({
      opportunity: goOpp,
      profile: makeProfile({ claimedSkills: ['Django'] }),
      now: FIXED_NOW,
    })
    expect(s1.results[0].status).toBe('not_stated')
    expect(s1.results[0].claimed).toBe(false)

    const javaOpp = makeOpportunity([
      makeReq('req-java', { kind: 'skill', skill: 'Java', skillKind: 'technical' }),
    ])
    const s2 = assessOpportunity({
      opportunity: javaOpp,
      profile: makeProfile({ claimedSkills: ['JavaScript'] }),
      now: FIXED_NOW,
    })
    expect(s2.results[0].status).toBe('not_stated')
    expect(s2.results[0].claimed).toBe(false)
  })

  it('requires evidence before marking skills supported (S3, S4, S10)', () => {
    const reactOpp = makeOpportunity([
      makeReq('req-react', { kind: 'skill', skill: 'React', skillKind: 'technical' }),
    ])
    const s3 = assessOpportunity({
      opportunity: reactOpp,
      profile: makeProfile({ claimedSkills: ['ReactJS'] }),
      now: FIXED_NOW,
    })
    expect(s3.results[0].status).toBe('evidence_needed')
    expect(s3.results[0].claimed).toBe(true)
    expect(s3.results[0].reason).toContain('React')

    const dockerOpp = makeOpportunity([
      makeReq('req-docker', { kind: 'skill', skill: 'Docker', skillKind: 'technical' }),
    ])
    const s4 = assessOpportunity({
      opportunity: dockerOpp,
      profile: makeProfile(),
      now: FIXED_NOW,
    })
    expect(s4.results[0].status).toBe('not_stated')
    expect(s4.results[0].claimed).toBe(false)
    expect(s4.results[0].reason).toContain('Docker')
  })

  it('distinguishes partial vs supported evidence based on type and http(s) url (S5–S9, S11)', () => {
    const reactOpp = makeOpportunity([
      makeReq('req-react', { kind: 'skill', skill: 'React', skillKind: 'technical' }),
    ])

    // S5: project without url -> partial
    const s5 = assessOpportunity({
      opportunity: reactOpp,
      profile: makeProfile({
        evidence: [makeEvidence({ id: 'ev-no-url', url: undefined })],
      }),
      now: FIXED_NOW,
    })
    expect(s5.results[0].status).toBe('partial')
    expect(s5.results[0].evidenceIds).toEqual(['ev-no-url'])

    // S6 & S9: project with valid https url even without claimedSkills -> supported
    const s6And9 = assessOpportunity({
      opportunity: reactOpp,
      profile: makeProfile({
        claimedSkills: [],
        evidence: [makeEvidence({ id: 'ev-valid', url: 'https://github.com/example/app' })],
      }),
      now: FIXED_NOW,
    })
    expect(s6And9.results[0].status).toBe('supported')
    expect(s6And9.results[0].claimed).toBe(false)
    expect(s6And9.results[0].evidenceIds).toEqual(['ev-valid'])
    expect(s6And9.results[0].reason).toContain('Campus Event Portal')

    // S7: coursework with valid url -> partial
    const s7 = assessOpportunity({
      opportunity: reactOpp,
      profile: makeProfile({
        evidence: [
          makeEvidence({
            id: 'ev-course',
            type: 'coursework',
            url: 'https://university.example.edu/course',
          }),
        ],
      }),
      now: FIXED_NOW,
    })
    expect(s7.results[0].status).toBe('partial')

    // S8: invalid url string -> partial
    const s8 = assessOpportunity({
      opportunity: reactOpp,
      profile: makeProfile({
        evidence: [makeEvidence({ id: 'ev-bad-url', url: 'not a url' })],
      }),
      now: FIXED_NOW,
    })
    expect(s8.results[0].status).toBe('partial')

    // S11: alias matching across evidence skills
    const testingOpp = makeOpportunity([
      makeReq('req-test', {
        kind: 'skill',
        skill: 'Testing (Vitest/Jest)',
        skillKind: 'technical',
      }),
    ])
    const s11 = assessOpportunity({
      opportunity: testingOpp,
      profile: makeProfile({
        evidence: [
          makeEvidence({
            id: 'ev-vitest',
            title: 'Test Suite Repo',
            skills: ['Vitest'],
            url: 'https://github.com/example/tests',
          }),
        ],
      }),
      now: FIXED_NOW,
    })
    expect(s11.results[0].status).toBe('supported')
    expect(s11.results[0].reason).toContain('Testing (Vitest/Jest)')
  })
})

describe('assessOpportunity — Free-text, Determinism & Summary (O1, D1, M1)', () => {
  it('marks free_text requirements as unable_to_assess (O1)', () => {
    const opp = makeOpportunity([makeReq('req-other', { kind: 'free_text' })])
    const res = assessOpportunity({ opportunity: opp, profile: makeProfile(), now: FIXED_NOW })

    expect(res.results[0].dimension).toBe('other')
    expect(res.results[0].status).toBe('unable_to_assess')
    expect(res.results[0].reason.toLowerCase()).toContain('free-text')
  })

  it('produces identical deterministic output for identical inputs and injected now (D1)', () => {
    const opp = makeOpportunity([
      makeReq('req-gpa', { kind: 'min_gpa', value: 3.2 }),
      makeReq('req-react', { kind: 'skill', skill: 'React', skillKind: 'technical' }),
    ])
    const profile = makeProfile({
      claimedSkills: ['React'],
      evidence: [makeEvidence()],
    })

    const first = assessOpportunity({ opportunity: opp, profile, now: FIXED_NOW })
    const second = assessOpportunity({ opportunity: opp, profile, now: FIXED_NOW })

    expect(first).toEqual(second)
    expect(first.computedAt).toBe('2026-11-29T06:00:00.000Z')
  })

  it('computes accurate 3-dimension summary counts independent of free_text items (M1)', () => {
    const opp = makeOpportunity([
      makeReq('req-gpa', { kind: 'min_gpa', value: 3.2 }),
      makeReq('req-sem', { kind: 'semester_range', min: 6, max: 8 }),
      makeReq('req-major', { kind: 'major_in', allowed: ['Computer Science'] }),
      makeReq('req-react', { kind: 'skill', skill: 'React', skillKind: 'technical' }),
      makeReq('req-ts', { kind: 'skill', skill: 'TypeScript', skillKind: 'technical' }),
      makeReq('req-git', { kind: 'skill', skill: 'Git', skillKind: 'technical' }),
      makeReq('req-docker', { kind: 'skill', skill: 'Docker', skillKind: 'technical' }),
      makeReq('req-other', { kind: 'free_text' }),
    ])

    const profile = makeProfile({
      gpa: 3.62,
      semester: 5,
      major: '',
      claimedSkills: ['Git'],
      evidence: [
        makeEvidence({
          id: 'ev-1',
          type: 'project',
          skills: ['React'],
          url: 'https://github.com/example/react',
        }),
        makeEvidence({
          id: 'ev-2',
          type: 'coursework',
          skills: ['TypeScript'],
          url: 'https://example.edu/ts',
        }),
      ],
    })

    const res = assessOpportunity({ opportunity: opp, profile, now: FIXED_NOW })

    expect(res.summary).toEqual({
      formal: { meets: 1, doesNotMeet: 1, unableToAssess: 1, total: 3 },
      competencyMatch: { stated: 3, notStated: 1, total: 4 },
      evidenceSufficiency: { withLink: 1, withoutLink: 1, none: 1, totalStated: 3 },
    })
  })
})
