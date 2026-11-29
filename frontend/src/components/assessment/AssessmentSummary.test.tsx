import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { assessOpportunity } from '@/domain/assessment'
import type { AssessmentSummary as AssessmentSummaryData } from '@/domain/types'
import { createSampleOpportunities, SAMPLE_STUDENT_PROFILE } from '@/services/sampleData'
import { AssessmentChips } from './AssessmentChips'
import { AssessmentSummary } from './AssessmentSummary'

const summary: AssessmentSummaryData = {
  formal: { meets: 3, doesNotMeet: 1, unableToAssess: 2, total: 6 },
  competencyMatch: { stated: 4, notStated: 2, total: 6 },
  evidenceSufficiency: { withLink: 2, withoutLink: 1, none: 1, totalStated: 4 },
}

const emptySummary: AssessmentSummaryData = {
  formal: { meets: 0, doesNotMeet: 0, unableToAssess: 0, total: 0 },
  competencyMatch: { stated: 0, notStated: 0, total: 0 },
  evidenceSufficiency: { withLink: 0, withoutLink: 0, none: 0, totalStated: 0 },
}

function visibleText(markup: string): string {
  return markup.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim()
}

describe('AssessmentSummary', () => {
  it('renders the three dimensions separately with each source count', () => {
    const markup = renderToStaticMarkup(<AssessmentSummary summary={summary} />)
    const sections = markup.match(/<section\b[^>]*>[\s\S]*?<\/section>/g) ?? []

    expect(sections.map(visibleText)).toEqual([
      'Formal Eligibility Total requirements 6 Met 3 Unmet 1 Unable to assess 2',
      'Competency Match Total competencies 6 Stated 4 Not stated 2',
      'Evidence Sufficiency Stated competencies 4 With link 2 Without link 1 No evidence 1',
    ])
    expect(markup.match(/<svg\b[^>]*aria-hidden="true"/g)).toHaveLength(3)
    expect(markup).toContain('md:grid-cols-3')
    expect(markup).toContain('bg-[var(--bg-card)]')
  })
})

describe('AssessmentChips', () => {
  it('renders inline counts using stated competencies as the evidence denominator', () => {
    const markup = renderToStaticMarkup(<AssessmentChips summary={{
      ...summary,
      formal: { meets: 3, doesNotMeet: 0, unableToAssess: 0, total: 3 },
    }} />)

    expect(visibleText(markup)).toBe('Formal 3/3 met · Competency 4/6 stated · Evidence 2/4 with link')
    expect(markup.match(/<svg\b[^>]*aria-hidden="true"/g)).toHaveLength(3)
    expect(markup).toContain('flex-wrap')
    expect(markup).toContain('bg-[var(--bg-subtle)]')
  })
})

describe.each([
  ['AssessmentSummary', AssessmentSummary, 'Met 3', 'Stated 0'],
  ['AssessmentChips', AssessmentChips, 'Formal 3/6 met', 'Competency 0/6 stated'],
] as const)('%s rendering', (_name, Component, formalText, competencyText) => {
  it('shows a distinct message for each empty dimension', () => {
    const text = visibleText(renderToStaticMarkup(<Component summary={emptySummary} />))

    expect(text).toContain('No formal requirements')
    expect(text).toContain('No competency requirements')
    expect(text).toContain('No stated competencies')
    expect(text).not.toMatch(/0\/0|NaN|Infinity|%/)
  })

  it('shows assessment counts for other dimensions when only evidence is empty', () => {
    const text = visibleText(renderToStaticMarkup(<Component summary={{
      formal: summary.formal,
      competencyMatch: { stated: 0, notStated: 6, total: 6 },
      evidenceSufficiency: emptySummary.evidenceSufficiency,
    }} />))

    expect(text).toContain('No stated competencies')
    expect(text).toContain(formalText)
    expect(text).toContain(competencyText)
    expect(text).not.toContain('No formal requirements')
    expect(text).not.toContain('No competency requirements')
    expect(text).not.toMatch(/0\/0|NaN|Infinity|%/)
  })
})

it('renders the assessment engine’s sample summary in both components', () => {
  const now = new Date('2026-11-29T07:00:00.000Z')
  const [opportunity] = createSampleOpportunities(now)
  const { summary } = assessOpportunity({ opportunity, profile: SAMPLE_STUDENT_PROFILE, now })
  const panel = visibleText(renderToStaticMarkup(<AssessmentSummary summary={summary} />))
  const chips = visibleText(renderToStaticMarkup(<AssessmentChips summary={summary} />))

  expect(panel).toContain(`Stated competencies ${summary.evidenceSufficiency.totalStated} With link ${summary.evidenceSufficiency.withLink}`)
  expect(chips).toContain(`Evidence ${summary.evidenceSufficiency.withLink}/${summary.evidenceSufficiency.totalStated} with link`)
  expect(`${panel} ${chips}`).not.toMatch(/%|score|tier|gauge/i)
})
