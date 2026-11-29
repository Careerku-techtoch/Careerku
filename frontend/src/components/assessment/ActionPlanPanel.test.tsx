import type { ComponentProps } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'
import { deriveActionTasks } from '@/domain/actions'
import { assessOpportunity } from '@/domain/assessment'
import { toSnapshotEntries } from '@/domain/snapshots'
import type { ActionTask, EvidenceItem, Opportunity, RequirementItem, StudentProfile } from '@/domain/types'
import { ActionPlanPanel } from './ActionPlanPanel'

const requirementDefaults = {
  importance: 'required',
  needsVerification: false,
  sourceText: null,
} as const

const requirements = [
  { ...requirementDefaults, id: 'req-sql', dimension: 'competency', label: 'Query data', criterion: { kind: 'skill', skill: 'SQL', skillKind: 'technical' } },
  { ...requirementDefaults, id: 'req-testing', dimension: 'competency', label: 'Automated tests', criterion: { kind: 'skill', skill: 'Vitest', skillKind: 'technical' } },
  { ...requirementDefaults, id: 'req-semester', dimension: 'formal', label: 'Active semester', criterion: { kind: 'semester_range', min: 5 } },
  { ...requirementDefaults, id: 'req-gpa', dimension: 'formal', label: 'Minimum GPA', criterion: { kind: 'min_gpa', value: 3.5 } },
] satisfies RequirementItem[]

const opportunity: Opportunity = {
  id: 'sample-internship',
  title: 'Engineering Intern',
  organization: 'Simpul Data (Sample)',
  orgInitials: 'SD',
  orgAccent: '#2a6b4f',
  category: 'internship',
  typeLabel: 'Internship',
  workMode: null,
  location: null,
  summary: '',
  description: '',
  deadline: null,
  sourceUrl: null,
  sourceName: 'Illustrative sample',
  benefitLabel: null,
  origin: 'sample',
  extractedAt: null,
  sourceText: null,
  requirementItems: requirements,
  curatedGuidance: {
    bySkill: { sql: { why: 'Used for data analysis.', hint: 'Publish queries for a small dataset.' } },
    portfolioIdeas: [],
  },
}

const testEvidence: EvidenceItem = {
  id: 'linked-test-project',
  title: 'Campus Library Test Suite',
  type: 'project',
  description: 'Automated tests for a library app.',
  url: 'https://example.com/library-tests',
  skills: ['Vitest'],
  addedAt: '2026-11-29T00:00:00.000Z',
}

const initialProfile: StudentProfile = {
  name: 'Sample Student',
  email: 'student@example.com',
  university: 'Sample University',
  major: 'Computer Science',
  semester: null,
  gpa: 3,
  claimedSkills: ['Vitest'],
  interests: [],
  evidence: [],
  isSample: true,
}
const profile = {
  ...initialProfile,
  evidence: [
    { ...testEvidence, id: 'coursework', title: 'Coursework Test Exercise', type: 'coursework' as const },
    testEvidence,
  ],
}

const now = new Date('2026-11-29T07:00:00.000Z')
const baseline = toSnapshotEntries(assessOpportunity({ opportunity, profile: initialProfile, now }))
const current = assessOpportunity({ opportunity, profile, now })
const { tasks, blockers } = deriveActionTasks({ opportunity, current, profile, baseline })

function renderPanel(overrides: Partial<ComponentProps<typeof ActionPlanPanel>> = {}) {
  return renderToStaticMarkup(
    <ActionPlanPanel
      tasks={tasks}
      blockers={blockers}
      requirements={requirements.toReversed()}
      evidence={profile.evidence}
      onAddEvidence={vi.fn()}
      {...overrides}
    />,
  )
}

describe('ActionPlanPanel', () => {
  it('renders engine-provided open and done tasks, criteria, and requirement IDs without manual status controls', () => {
    const markup = renderPanel()

    for (const task of tasks) {
      expect(markup).toContain(`data-requirement-id="${task.requirementId}"`)
      expect(markup).toContain(task.title)
      expect(markup).toContain(task.doneCriteria)
    }
    expect(markup).toMatch(/aria-hidden="true"[^>]*>[\s\S]*?<\/svg>Open<\/span>/)
    expect(markup).toMatch(/aria-hidden="true"[^>]*>[\s\S]*?<\/svg>Done<\/span>/)
    expect(markup).not.toMatch(/checkbox|aria-checked|guarantee/i)
  })

  it('labels available guidance and omits the section when there is no guidance', () => {
    expect(renderPanel().match(/Curated guidance/g)).toHaveLength(1)
    expect(renderPanel()).toContain('Used for data analysis.')
    expect(renderPanel()).toContain('Publish queries for a small dataset.')
  })

  it('resolves satisfying evidence by ID and ignores alternatives that share the skill', () => {
    const markup = renderPanel()

    expect(markup).toContain('Satisfying evidence')
    expect(markup).toContain('Campus Library Test Suite')
    expect(markup).not.toContain('Coursework Test Exercise')

    const withoutMatchingEvidence = renderPanel({ evidence: profile.evidence.slice(0, 1) })
    expect(withoutMatchingEvidence).toContain('Done</span>')
    expect(withoutMatchingEvidence).not.toContain('Satisfying evidence')
  })

  it.each(['add_evidence', 'upgrade_evidence', 'state_or_learn'] satisfies ActionTask['kind'][])(
    'offers a native Add evidence button for an open %s task with a skill requirement',
    (kind) => {
      const task: ActionTask = {
        id: 'task-sql',
        opportunityId: opportunity.id,
        requirementId: 'req-sql',
        title: 'Publish a sample query',
        doneCriteria: 'Add a linked project.',
        kind,
        state: 'open',
      }
      const markup = renderPanel({ tasks: [task] })

      expect(markup).toMatch(/<button type="button"[^>]*>.*Add evidence<\/button>/)
    },
  )

  it('keeps tasks visible without an evidence action when skill metadata is missing or the task is done', () => {
    const markup = renderPanel({ requirements: requirements.filter(({ id }) => id !== 'req-sql') })

    expect(markup).toContain('Show or build SQL')
    expect(markup).toContain('Campus Library Test Suite')
    expect(markup).not.toContain('<button')
  })

  it('links the profile task to /profile using a native anchor', () => {
    expect(renderPanel()).toMatch(/<a href="\/profile"[^>]*>Go to Profile<\/a>/)
  })

  it('keeps formal blockers and their engine reasons visible in a separate section even without actions', () => {
    const markup = renderPanel({ tasks: [] })

    expect(markup).toContain('No preparation actions available.')
    expect(markup).toMatch(/<section[^>]*><h3[^>]*>Blocking criteria<\/h3>/)
    expect(markup).toContain('data-requirement-id="req-gpa"')
    expect(markup).toContain('Minimum GPA')
    expect(markup).toContain('Does not meet requirement')
    expect(blockers).toHaveLength(1)
    expect(markup).toContain(blockers[0].reason)
  })

  it('omits the blocker section when both lists are empty', () => {
    const markup = renderPanel({ tasks: [], blockers: [] })

    expect(markup).toContain('No preparation actions available.')
    expect(markup).not.toContain('Blocking criteria')
  })
})
