import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { assessOpportunity } from '@/domain/assessment'
import type { RequirementItem, RequirementResult } from '@/domain/types'
import { createSampleOpportunities, SAMPLE_STUDENT_PROFILE } from '@/services/sampleData'
import { RequirementList } from './RequirementList'
import { RequirementStatusBadge } from './RequirementStatusBadge'

const sourceText = 'Available for <five months>.\nSchedule & location will be confirmed.'

const requirements: RequirementItem[] = [
  {
    id: 'availability', dimension: 'other', label: 'Five-month availability', importance: 'required',
    criterion: { kind: 'free_text' }, sourceText, needsVerification: true,
  },
  {
    id: 'react', dimension: 'competency', label: 'React', importance: 'preferred',
    criterion: { kind: 'skill', skill: 'React', skillKind: 'technical' }, sourceText: null, needsVerification: false,
  },
  {
    id: 'gpa', dimension: 'formal', label: 'Minimum GPA', importance: 'required',
    criterion: { kind: 'min_gpa', value: 3.2 }, sourceText: null, needsVerification: false,
  },
  {
    id: 'semester', dimension: 'formal', label: 'Active semester', importance: 'preferred',
    criterion: { kind: 'semester_range', min: 5 }, sourceText: null, needsVerification: true,
  },
]

const results: RequirementResult[] = [
  {
    requirementId: 'react', dimension: 'competency', status: 'supported',
    reason: 'A linked project lists React.', evidenceIds: ['project-1'],
  },
  {
    requirementId: 'semester', dimension: 'formal', status: 'meets',
    reason: 'Semester 5 meets the minimum.', evidenceIds: [],
  },
  {
    requirementId: 'availability', dimension: 'other', status: 'unable_to_assess',
    reason: 'Check your availability against the posting.', evidenceIds: [],
  },
  {
    requirementId: 'gpa', dimension: 'formal', status: 'unable_to_assess',
    reason: 'GPA is not set in your profile.', evidenceIds: [],
  },
]

function renderList(items = requirements, assessed = results): string {
  return renderToStaticMarkup(<RequirementList requirements={items} results={assessed} />)
}

function visibleText(markup: string): string {
  return markup.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim()
}

describe('RequirementList', () => {
  it('joins by ID and groups results in dimension order while preserving each group’s result order', () => {
    const markup = renderList()
    const sections = markup.match(/<section\b[^>]*>[\s\S]*?<\/section>/g) ?? []

    expect(sections.map(visibleText)).toEqual([
      'Formal Eligibility Active semester Meets requirement Preferred Needs verification Semester 5 meets the minimum. Minimum GPA Unable to assess GPA is not set in your profile.',
      'Competency Match React Supported by evidence Preferred A linked project lists React.',
      'Other Requirements Five-month availability Review manually Needs verification Check your availability against the posting. Source text Available for &lt;five months&gt;. Schedule &amp; location will be confirmed.',
    ])
    expect(markup).toContain('bg-[var(--bg-card)]')
    expect(markup).toContain('text-[var(--text-secondary)]')
    expect(markup).toContain('flex-wrap')
  })

  it('shows Preferred and Needs verification on the individual rows that carry those flags', () => {
    const rows = (renderList().match(/<li\b[^>]*>[\s\S]*?<\/li>/g) ?? []).map(visibleText)
    const rowsWith = (marker: string) => rows.filter((row) => row.includes(marker))

    expect(rowsWith('Preferred')).toEqual([
      expect.stringMatching(/^Active semester /), expect.stringMatching(/^React /),
    ])
    expect(rowsWith('Needs verification')).toEqual([
      expect.stringMatching(/^Active semester /), expect.stringMatching(/^Five-month availability /),
    ])
  })

  it('preserves source text as an escaped quotation in a native disclosure closed by default', () => {
    const markup = renderList()
    const disclosures = markup.match(/<details\b[^>]*>[\s\S]*?<\/details>/g) ?? []

    expect(disclosures).toHaveLength(1)
    expect(disclosures[0]).toMatch(/^<details\s[^>]*><summary\b[^>]*>Source text<\/summary>/)
    expect(disclosures[0]).not.toMatch(/^<details\b[^>]*\bopen(?:\s|=|>)/)
    expect(disclosures[0]).toContain('Available for &lt;five months&gt;.\nSchedule &amp; location will be confirmed.')
    expect(disclosures[0]).not.toContain('<five months>')
  })

  it('omits disclosures when the source is null or whitespace only', () => {
    const markup = renderList(requirements.map((item) => ({
      ...item,
      sourceText: item.sourceText === null ? null : ' \n\t ',
    })))

    expect(markup).not.toContain('<details')
  })

  it('preserves an assessed result and its reason when its metadata is missing', () => {
    const result: RequirementResult = {
      requirementId: 'missing-metadata', dimension: 'competency', status: 'partial',
      reason: 'Relevant coursework is listed.', evidenceIds: ['coursework-1'],
    }
    const markup = renderList(requirements, [result])

    expect(visibleText(markup)).toBe('Competency Match missing-metadata Partially supported Relevant coursework is listed.')
    expect(markup).not.toContain('<details')
  })

  it('shows a clear empty state when there are no assessed results', () => {
    const markup = renderList(requirements, [])

    expect(visibleText(markup)).toBe('No assessed requirements.')
    expect(markup).not.toContain('<section')
  })

  it('shows Review manually only for an unassessable other requirement', () => {
    expect(visibleText(renderToStaticMarkup(
      <RequirementStatusBadge status="unable_to_assess" dimension="other" />,
    ))).toBe('Review manually')
    expect(visibleText(renderToStaticMarkup(
      <RequirementStatusBadge status="unable_to_assess" dimension="formal" />,
    ))).toBe('Unable to assess')
    expect(visibleText(renderToStaticMarkup(
      <RequirementStatusBadge status="unable_to_assess" />,
    ))).toBe('Unable to assess')
    expect(visibleText(renderToStaticMarkup(
      <RequirementStatusBadge status="meets" dimension="other" />,
    ))).toBe('Meets requirement')
  })

  it('renders every reason from an actual assessment result', () => {
    const now = new Date('2026-11-29T07:00:00.000Z')
    const [opportunity] = createSampleOpportunities(now)
    const { results } = assessOpportunity({ opportunity, profile: SAMPLE_STUDENT_PROFILE, now })
    const markup = renderList(opportunity.requirementItems, results)

    expect(markup.match(/<li\b/g)).toHaveLength(results.length)
    for (const { reason } of results) {
      expect(markup).toContain(renderToStaticMarkup(<>{reason}</>))
    }
    expect(visibleText(markup)).not.toMatch(/%|\b(score|tier|gauge)\b/i)
  })
})
