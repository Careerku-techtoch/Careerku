import { describe, expect, it } from 'vitest'
import { diffEntries, toSnapshotEntries } from './snapshots'
import type { AssessmentResult, RequirementChange, RequirementStatus, SnapshotEntry } from './types'

describe('toSnapshotEntries', () => {
  it('keeps only the requirement ID and status from each assessment result', () => {
    const assessment: AssessmentResult = {
      opportunityId: 'opp-frontend',
      computedAt: '2026-11-29T07:00:00.000Z',
      results: [
        {
          requirementId: 'req-gpa',
          dimension: 'formal',
          status: 'meets',
          reason: 'GPA meets the minimum.',
          evidenceIds: [],
        },
        {
          requirementId: 'req-react',
          dimension: 'competency',
          status: 'supported',
          reason: 'A project with a public link lists React.',
          evidenceIds: ['ev-react'],
          claimed: true,
        },
      ],
      summary: {
        formal: { meets: 1, doesNotMeet: 0, unableToAssess: 0, total: 1 },
        competencyMatch: { stated: 1, notStated: 0, total: 1 },
        evidenceSufficiency: { withLink: 1, withoutLink: 0, none: 0, totalStated: 1 },
      },
    }

    expect(toSnapshotEntries(assessment)).toEqual([
      { requirementId: 'req-gpa', status: 'meets' },
      { requirementId: 'req-react', status: 'supported' },
    ])
  })
})

describe('diffEntries', () => {
  it('reports evidence_needed → supported as improved (R1)', () => {
    expect(
      diffEntries(
        [{ requirementId: 'req-react', status: 'evidence_needed' }],
        [{ requirementId: 'req-react', status: 'supported' }],
      ),
    ).toEqual([
      {
        requirementId: 'req-react',
        from: 'evidence_needed',
        to: 'supported',
        direction: 'improved',
      },
    ])
  })

  it('returns an empty diff when statuses are unchanged even if entries are reordered (R2)', () => {
    const previous: SnapshotEntry[] = [
      { requirementId: 'req-gpa', status: 'meets' },
      { requirementId: 'req-react', status: 'partial' },
    ]
    const current = [...previous].reverse()

    expect(diffEntries(previous, current)).toEqual([])
  })

  it.each<[RequirementStatus, RequirementStatus, RequirementChange['direction']]>([
    ['not_stated', 'evidence_needed', 'improved'],
    ['evidence_needed', 'partial', 'improved'],
    ['partial', 'supported', 'improved'],
    ['supported', 'partial', 'regressed'],
    ['partial', 'not_stated', 'regressed'],
    ['unable_to_assess', 'meets', 'improved'],
    ['does_not_meet', 'meets', 'improved'],
    ['meets', 'unable_to_assess', 'regressed'],
    ['meets', 'does_not_meet', 'regressed'],
    ['unable_to_assess', 'does_not_meet', 'changed'],
    ['does_not_meet', 'unable_to_assess', 'changed'],
    ['supported', 'meets', 'changed'],
  ])('reports %s → %s as %s', (from, to, direction) => {
    const requirementId = 'req-1'

    expect(diffEntries([{ requirementId, status: from }], [{ requirementId, status: to }])).toEqual([
      { requirementId, from, to, direction },
    ])
  })

  it('skips entries whose requirement ID only appears in one snapshot', () => {
    expect(
      diffEntries(
        [{ requirementId: 'req-removed', status: 'evidence_needed' }],
        [{ requirementId: 'req-added', status: 'supported' }],
      ),
    ).toEqual([])
  })
})
