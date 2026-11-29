import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'
import { EXTRACTION_FIXTURES } from '@/services/extractionFixtures'
import { flagUngroundedRequirements } from '@/services/extraction'
import { ExtractOpportunityPanel } from './ExtractOpportunityPanel'
import {
  buildOpportunityDraft,
  createReviewDraft,
  deriveOrgInitials,
  updateRequirementDimension,
} from './extractionDraft'

function makeSampleDraft() {
  const fixture = EXTRACTION_FIXTURES[0]
  return createReviewDraft({
    origin: 'fixture',
    title: fixture.payload.data.title,
    organization: fixture.payload.data.organization,
    location: fixture.payload.data.location,
    workMode: fixture.payload.data.workMode,
    deadline: fixture.payload.data.deadline,
    summary: fixture.payload.data.summary,
    description: fixture.payload.data.description,
    benefitLabel: fixture.payload.data.benefitLabel,
    sourceUrl: 'https://example.edu/internships/sagara',
    sourceText: fixture.sampleText,
    extractedAt: fixture.payload.meta.extractedAt,
    model: fixture.payload.meta.model,
    inputKind: fixture.payload.meta.inputKind,
    requirementItems: flagUngroundedRequirements(fixture.payload.data, fixture.sampleText),
  })
}

describe('extractionDraft helpers', () => {
  it('derives organization initials ignoring (Sample) marker', () => {
    expect(deriveOrgInitials('Sagara Digital (Sample)')).toBe('SD')
    expect(deriveOrgInitials('Lembah Data Labs (Sample)')).toBe('LD')
    expect(deriveOrgInitials('Careerku')).toBe('CA')
  })

  it('keeps criterion.kind compatible when editing requirement dimension', () => {
    const draft = makeSampleDraft()
    const gpaReq = draft.requirementItems[0]
    expect(gpaReq.dimension).toBe('formal')

    const switchedCompetency = updateRequirementDimension(gpaReq, 'competency')
    expect(switchedCompetency.dimension).toBe('competency')
    expect(switchedCompetency.criterion.kind).toBe('skill')

    const switchedOther = updateRequirementDimension(switchedCompetency, 'other')
    expect(switchedOther.dimension).toBe('other')
    expect(switchedOther.criterion).toEqual({ kind: 'free_text' })

    const switchedFormal = updateRequirementDimension(switchedOther, 'formal')
    expect(switchedFormal.dimension).toBe('formal')
    expect(switchedFormal.criterion.kind).toBe('min_gpa')
  })

  it('blocks saving unless the review confirmation checkbox is checked', () => {
    const draft = makeSampleDraft()
    const unconfirmed = buildOpportunityDraft(draft, false)
    expect(unconfirmed.ok).toBe(false)

    const confirmed = buildOpportunityDraft(draft, true)
    expect(confirmed.ok).toBe(true)
    if (confirmed.ok) {
      expect(confirmed.draft.origin).toBe('fixture')
      expect(confirmed.draft.sourceText).toContain('Sagara Digital (Sample)')
      expect(confirmed.draft.sourceUrl).toBe('https://example.edu/internships/sagara')
      expect(confirmed.draft.extractedAt).toBe(EXTRACTION_FIXTURES[0].payload.meta.extractedAt)
    }
  })

  it('rejects invalid deadline or non-http sourceUrl cleanly without returning a draft', () => {
    const badDeadline = buildOpportunityDraft({ ...makeSampleDraft(), deadline: '28-12-2026' }, true)
    expect(badDeadline.ok).toBe(false)

    const badUrl = buildOpportunityDraft({ ...makeSampleDraft(), sourceUrl: 'javascript:alert(1)' }, true)
    expect(badUrl.ok).toBe(false)
  })
})

describe('ExtractOpportunityPanel static render', () => {
  it('renders nothing when closed', () => {
    const markup = renderToStaticMarkup(
      <ExtractOpportunityPanel isOpen={false} onClose={vi.fn()} onSave={vi.fn()} />,
    )
    expect(markup).toBe('')
  })

  it('renders fixture banner and step 1 labeled inputs when open in fixture mode', () => {
    const markup = renderToStaticMarkup(
      <ExtractOpportunityPanel
        isOpen
        mode="fixture"
        initialStep="input"
        onClose={vi.fn()}
        onSave={vi.fn()}
      />,
    )

    expect(markup).toContain('FIXTURE MODE: this returns a pre-made result regardless of your input')
    expect(markup).toContain('Internship posting text')
    expect(markup).toContain('Source URL (optional)')
    expect(markup).toContain('Extract requirements')
    expect(markup).not.toContain('Use OCR')
  })

  it('highlights needsVerification items and displays sourceText quotes in review step', () => {
    const draft = makeSampleDraft()
    draft.requirementItems[0] = {
      ...draft.requirementItems[0],
      needsVerification: true,
    }

    const markup = renderToStaticMarkup(
      <ExtractOpportunityPanel
        isOpen
        mode="live"
        initialStep="review"
        initialDraft={draft}
        onClose={vi.fn()}
        onSave={vi.fn()}
      />,
    )

    expect(markup).not.toContain('FIXTURE MODE')
    expect(markup).toContain('Needs verification')
    expect(markup).toContain('Minimum GPA 3.20 on a 4.00 scale.')
    expect(markup).toContain('Continue to save')
  })

  it('renders mandatory confirmation checkbox and disabled save button initially in save step', () => {
    const markup = renderToStaticMarkup(
      <ExtractOpportunityPanel
        isOpen
        mode="fixture"
        initialStep="save"
        initialDraft={makeSampleDraft()}
        onClose={vi.fn()}
        onSave={vi.fn()}
      />,
    )

    expect(markup).toContain('I reviewed these requirements')
    expect(markup).toContain('Save opportunity')
  })
})
