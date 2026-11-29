import { renderToStaticMarkup } from 'react-dom/server'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it, vi } from 'vitest'
import { assessOpportunity } from '@/domain/assessment'
import type { AssessmentResult, Opportunity } from '@/domain/types'
import { CareerkuContext } from '@/hooks/careerkuContext'
import type { CareerkuContextValue } from '@/hooks/careerkuContext'
import { assessOpportunities, createCareerkuState } from '@/hooks/careerkuState'
import { OpportunityCard } from './OpportunityCard'
import { OpportunityDetailDrawer } from './OpportunityDetailDrawer'

const now = new Date('2026-11-29T12:00:00')
const store = createCareerkuState({ now: () => now })
const sample = store.sampleOpportunities[0]
const { profile } = store.getState()
const computed = assessOpportunity({ opportunity: sample, profile, now })
const source = 'https://example.com/internship'
const metadataMissing = { deadline: null, location: null, workMode: null, benefitLabel: null } as const
const assessmentMissing: Record<string, AssessmentResult> = {}

function renderCard(opportunity: Opportunity, assessment: AssessmentResult | undefined) {
  return renderToStaticMarkup(<OpportunityCard opportunity={opportunity} assessment={assessment} onViewDetails={vi.fn()} />)
}

function renderDrawer(
  selectedOpportunity: Opportunity | null,
  assessments = selectedOpportunity ? assessOpportunities([selectedOpportunity], profile, now) : assessmentMissing,
) {
  const context = {
    ...store,
    ...store.getState(),
    selectedOpportunity,
    assessments,
    opportunities: selectedOpportunity ? [selectedOpportunity] : [],
    openOpportunityDetail: store.selectOpportunity,
    closeOpportunityDetail: () => store.selectOpportunity(null),
    toast: null,
    showToast: vi.fn(),
    dismissToast: vi.fn(),
  } satisfies CareerkuContextValue

  return renderToStaticMarkup(
    <MemoryRouter>
      <CareerkuContext.Provider value={context}>
        <OpportunityDetailDrawer />
      </CareerkuContext.Provider>
    </MemoryRouter>,
  )
}

describe('OpportunityCard', () => {
  it('renders the engine summary, origin, and details trigger', () => {
    const markup = renderCard(sample, computed)
    const { formal, competencyMatch, evidenceSufficiency } = computed.summary

    expect(markup).toContain('Sample data')
    expect(markup).toContain(`Formal ${formal.meets}/${formal.total} met`)
    expect(markup).toContain(`Competency ${competencyMatch.stated}/${competencyMatch.total} stated`)
    expect(markup).toContain(`Evidence ${evidenceSufficiency.withLink}/${evidenceSufficiency.totalStated} with link`)
    expect(markup).toContain('View details')
    expect(markup).not.toMatch(/%|Tracker|score|Verified/i)
  })

  it.each([
    ['missing', undefined],
    ['from a different opportunity', { ...computed, opportunityId: 'other-opportunity' }],
  ] as const)('keeps details available with assessment %s and nullable metadata', (_name, assessment) => {
    const markup = renderCard({ ...sample, ...metadataMissing, origin: 'fixture' }, assessment)

    expect(markup).toContain('Fixture result')
    expect(markup).toContain('Assessment unavailable.')
    expect(markup).toContain('No deadline listed')
    expect(markup).not.toContain('Assessment summary')
  })

  it('renders the extracted origin with its date and valid source', () => {
    const markup = renderCard({ ...sample, origin: 'extracted', extractedAt: now.toISOString(), sourceUrl: source }, computed)

    expect(markup).toContain('Extracted <time')
    expect(markup).toContain(`href="${source}" target="_blank" rel="noopener noreferrer"`)
    expect(markup).toContain('View source')
  })

  it('renders Deadline passed when deadline is earlier than today', () => {
    const markup = renderCard({ ...sample, deadline: '2020-01-01' }, computed)
    expect(markup).toContain('Deadline passed')
  })
})

describe('OpportunityDetailDrawer', () => {
  it('renders nothing when no opportunity is selected', () => {
    expect(renderDrawer(null)).toBe('')
  })

  it('renders requirements and their engine reasons, plus close and assessment actions', () => {
    const markup = renderDrawer(sample)

    expect(markup).toContain('<dialog')
    expect(markup).toContain('Sample data')
    expect(markup).toContain('aria-label="Close details"')
    expect(markup).toContain('Open assessment')
    for (const { reason } of computed.results) {
      const reasonMarkup = renderToStaticMarkup(<p>{reason}</p>)
      expect(markup).toContain(reasonMarkup.slice(3, -4))
    }
    expect(markup).not.toMatch(/Tracker|Required Documents|Verified|%/i)
  })

  it('handles absent assessment and metadata without presenting invented results or links', () => {
    const markup = renderDrawer({ ...sample, ...metadataMissing }, assessmentMissing)

    expect(markup).toContain('Assessment unavailable.')
    expect(markup).toContain('No deadline listed')
    expect(markup).not.toMatch(/<a |Location and work mode|Benefits:|No assessed requirements/)
  })

  it.each([
    ['extracted', 'View source'],
    ['fixture', 'Submitted source'],
  ] as const)('renders one source link for %s with a clear label and new-tab attributes', (origin, label) => {
    const markup = renderDrawer({ ...sample, origin, sourceUrl: source })

    expect(markup).toContain(label)
    expect(markup).toContain(`href="${source}" target="_blank" rel="noopener noreferrer"`)
    expect(markup.match(/<a /g)).toHaveLength(1)
    if (origin === 'fixture') {
      expect(markup).toContain('Fixture results use pre-made data.')
      expect(markup).not.toContain('View source')
    }
  })

  it.each(['extracted', 'fixture'] as const)('omits invalid source links for %s', (origin) => {
    const markup = renderDrawer({ ...sample, origin, sourceUrl: 'ftp://example.com/post' })

    expect(markup).not.toMatch(/<a |View source|Submitted source/)
  })
})
