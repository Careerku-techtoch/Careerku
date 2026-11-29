import type { ComponentProps } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'
import type { AssessmentSnapshot, RequirementItem, RequirementStatus, SnapshotEntry } from '@/domain/types'
import { ReassessmentPanel } from './ReassessmentPanel'

const defaults = { importance: 'required', sourceText: null, needsVerification: false } as const
const requirements = [
  { ...defaults, id: 'req-git', label: 'Version control', dimension: 'competency', criterion: { kind: 'skill', skill: 'Git', skillKind: 'technical' } },
  { ...defaults, id: 'req-sql', label: 'SQL', dimension: 'competency', criterion: { kind: 'skill', skill: 'SQL', skillKind: 'technical' } },
  { ...defaults, id: 'req-react', label: 'React', dimension: 'competency', criterion: { kind: 'skill', skill: 'React', skillKind: 'technical' } },
  { ...defaults, id: 'req-gpa', label: 'Minimum GPA', dimension: 'formal', criterion: { kind: 'min_gpa', value: 3.5 } },
  { ...defaults, id: 'req-semester', label: 'Active semester', dimension: 'formal', criterion: { kind: 'semester_range', min: 5 } },
  { ...defaults, id: 'req-other', label: 'Availability', dimension: 'other', criterion: { kind: 'free_text' } },
] satisfies RequirementItem[]

const active = 'opportunity-one'
const at = '2026-11-29T09:00:00.000Z'

function snapshot(
  id: string,
  label: AssessmentSnapshot['label'],
  entries: Record<string, RequirementStatus>,
  overrides: Partial<AssessmentSnapshot> = {},
): AssessmentSnapshot {
  return {
    id,
    opportunityId: active,
    at,
    label,
    entries: Object.entries(entries).map(([requirementId, status]): SnapshotEntry => ({ requirementId, status })),
    ...overrides,
  }
}

function renderPanel(overrides: Partial<ComponentProps<typeof ReassessmentPanel>> = {}) {
  return renderToStaticMarkup(
    <ReassessmentPanel
      opportunityId={active}
      requirements={requirements}
      snapshots={[]}
      onReassess={vi.fn()}
      {...overrides}
    />,
  )
}

describe('ReassessmentPanel', () => {
  it('shows the linked-evidence transition between requirement badges and marks it Improved', () => {
    const baseline = snapshot('base', 'baseline', { 'req-git': 'evidence_needed' })
    const captured = snapshot('after-link', 'reassessment', { 'req-git': 'supported' })
    const markup = renderPanel({ baselineSnapshotId: baseline.id, snapshots: [baseline, captured] })

    expect(markup).toMatch(/<button type="button"[^>]*>.*Reassess<\/button>/)
    expect(markup).toContain('1 of 1 gaps closed since baseline')
    expect(markup).toMatch(/data-requirement-id="req-git".*Version control.*aria-hidden="true".*Improved.*Evidence needed.*→.*Supported by evidence/)
    expect(markup).toMatch(/Compared with the baseline from <time dateTime="2026-11-29T09:00:00.000Z"/i)
  })

  it('counts all competency gap statuses and only closes them on Supported, excluding blockers and free text', () => {
    const baseline = snapshot('base', 'baseline', {
      'req-git': 'evidence_needed',
      'req-sql': 'not_stated',
      'req-react': 'partial',
      'req-gpa': 'does_not_meet',
      'req-semester': 'unable_to_assess',
      'req-other': 'unable_to_assess',
    })
    const captured = snapshot('current', 'reassessment', {
      'req-git': 'supported',
      'req-sql': 'evidence_needed',
      'req-react': 'partial',
      'req-gpa': 'meets',
      'req-semester': 'meets',
      'req-other': 'unable_to_assess',
    })
    const markup = renderPanel({ baselineSnapshotId: baseline.id, snapshots: [baseline, captured] })

    expect(markup).toContain('2 of 4 gaps closed since baseline')
    expect(markup).toContain('Minimum GPA')
  })

  it('keeps a formal gap open if it becomes a blocker and surfaces Changed and Regressed', () => {
    const baseline = snapshot('base', 'baseline', {
      'req-git': 'supported',
      'req-semester': 'unable_to_assess',
    })
    const captured = snapshot('new', 'reassessment', {
      'req-git': 'partial',
      'req-semester': 'does_not_meet',
    })
    const markup = renderPanel({ baselineSnapshotId: baseline.id, snapshots: [baseline, captured] })

    expect(markup).toContain('0 of 1 gaps closed since baseline')
    expect(markup).toMatch(/data-requirement-id="req-git".*aria-hidden="true".*Regressed.*Supported by evidence.*Partially supported/)
    expect(markup).toMatch(/data-requirement-id="req-semester".*aria-hidden="true".*Changed.*Unable to assess.*Does not meet requirement/)
  })

  it('recomputes closed gaps from the latest saved statuses after a previously closed gap reopens', () => {
    const entries = { 'req-git': 'evidence_needed' } as const
    const baseline = snapshot('base', 'baseline', entries)
    const closed = snapshot('closed', 'reassessment', { 'req-git': 'supported' })
    const reopened = snapshot('reopened', 'reassessment', entries)
    const markup = renderPanel({ baselineSnapshotId: baseline.id, snapshots: [baseline, closed, reopened] })

    expect(markup).toContain('0 of 1 gaps closed since baseline')
    expect(markup).toContain('No requirement status changes since the baseline.')
  })

  it('uses the previous snapshot of this opportunity without a valid baseline and excludes other history', () => {
    const first = snapshot('first', 'reassessment', { 'req-git': 'not_stated' })
    const previous = snapshot('previous', 'reassessment', { 'req-git': 'partial' })
    const latest = snapshot('latest', 'reassessment', { 'req-git': 'supported' })
    const other = snapshot('other', 'baseline', { 'req-git': 'supported' }, {
      opportunityId: 'opportunity-two', at: '2026-12-01T12:00:00.000Z',
    })
    const markup = renderPanel({ baselineSnapshotId: other.id, snapshots: [first, previous, other, latest] })

    expect(markup).toContain('Compared with the previous snapshot')
    expect(markup).toContain('1 of 1 gaps closed since previous snapshot')
    expect(markup).toMatch(/Partially supported.*→.*Supported by evidence/)
    expect(markup).not.toMatch(/since baseline|Not stated yet|2026-12-01/)
  })

  it('does not compare an older reassessment against a newly captured baseline', () => {
    const old = snapshot('old', 'reassessment', { 'req-git': 'not_stated' })
    const baseline = snapshot('new-base', 'baseline', { 'req-git': 'supported' })
    const markup = renderPanel({ baselineSnapshotId: baseline.id, snapshots: [old, baseline] })

    expect(markup).toContain('Reassess to capture the current requirement statuses.')
    expect(markup).not.toContain('Compared with')
  })

  it('keeps the original baseline active and renders captured timestamps and labels in reverse capture order', () => {
    const baseline = snapshot('base', 'baseline', { 'req-git': 'not_stated' })
    const previous = snapshot('previous', 'reassessment', { 'req-git': 'partial' })
    const latest = snapshot('new', 'reassessment', { 'req-git': 'supported' }, { at: '2026-11-30T12:00:00.000Z' })
    const markup = renderPanel({ baselineSnapshotId: baseline.id, snapshots: [baseline, previous, latest] })
    const history = markup.slice(markup.indexOf('Snapshot history'))

    expect(markup).toMatch(/Not stated yet.*→.*Supported by evidence/)
    expect(history).toMatch(/Reassessment.*2026-11-30T12:00:00.000Z.*Reassessment.*Baseline.*2026-11-29T09:00:00.000Z/)
  })

  it('distinguishes a comparable snapshot with no preparation gaps from one with no changes', () => {
    const entries = { 'req-git': 'supported', 'req-gpa': 'does_not_meet', 'req-other': 'unable_to_assess' } as const
    const baseline = snapshot('base', 'baseline', entries)
    const latest = snapshot('after', 'reassessment', entries)
    const markup = renderPanel({ baselineSnapshotId: baseline.id, snapshots: [baseline, latest] })

    expect(markup).toContain('No preparation gaps in the baseline.')
    expect(markup).toContain('No requirement status changes since the baseline.')
    expect(markup).not.toContain('Requirement changes')
  })

  it('distinguishes empty history from the first reassessment without a comparator', () => {
    expect(renderPanel()).toContain('No snapshots for this opportunity yet.')

    const first = snapshot('first', 'reassessment', { 'req-git': 'partial' })
    const markup = renderPanel({ snapshots: [first] })

    expect(markup).toContain('Reassessment captured. There is no earlier snapshot to compare.')
    expect(markup).not.toMatch(/No requirement status changes|gaps closed/)
  })

  it('renders available history if a persisted timestamp cannot be formatted', () => {
    const first = snapshot('first', 'reassessment', {}, { at: 'invalid time' })

    expect(renderPanel({ snapshots: [first] })).toContain('Time unavailable')
  })
})
