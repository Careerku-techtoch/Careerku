import { renderToStaticMarkup } from 'react-dom/server'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { describe, expect, it, vi } from 'vitest'
import { CareerkuContext, type CareerkuContextValue } from '@/hooks/careerkuContext'
import { assessOpportunities, createCareerkuState } from '@/hooks/careerkuState'
import { AnalyzePage } from './AnalyzePage'

function renderAnalyzeAt(
  store: ReturnType<typeof createCareerkuState>,
  now: Date,
  initialEntry = '/analyze',
) {
  const state = store.getState()
  const opportunities = [...store.sampleOpportunities, ...state.customOpportunities]
  const assessments = assessOpportunities(opportunities, state.profile, now)

  const context: CareerkuContextValue = {
    ...store,
    ...state,
    opportunities,
    assessments,
    selectedOpportunity: null,
    openOpportunityDetail: store.selectOpportunity,
    closeOpportunityDetail: () => store.selectOpportunity(null),
    toast: null,
    showToast: vi.fn(),
    dismissToast: vi.fn(),
  }

  return renderToStaticMarkup(
    <MemoryRouter initialEntries={[initialEntry]}>
      <CareerkuContext.Provider value={context}>
        <Routes>
          <Route path="/analyze" element={<AnalyzePage />} />
        </Routes>
      </CareerkuContext.Provider>
    </MemoryRouter>,
  )
}

describe('AnalyzePage (T-420)', () => {
  it('renders 3-dimension assessment, requirements, action plan, evidence, and reassessment without percentages', () => {
    const now = new Date('2026-11-29T12:00:00')
    const store = createCareerkuState({ now: () => now })
    const markup = renderAnalyzeAt(store, now)

    expect(markup).toContain('Assessment')
    expect(markup).toContain('Rule-based assessment against this opportunity&#x27;s requirements.')
    expect(markup).toContain('Requirements')
    expect(markup).toContain('Action plan')
    expect(markup).toContain('Start preparation plan')
    expect(markup).toContain('Profile evidence for this opportunity')
    expect(markup).toContain('Reassessment')
    expect(markup).not.toMatch(/\d+%/)
    expect(markup).not.toContain('Match Score')
    expect(markup).not.toContain('AI Skill Gap')
  })

  it('assesses a different opportunity independently via ?opportunity=<id> and handles unknown ids', () => {
    const now = new Date('2026-11-29T12:00:00')
    const store = createCareerkuState({ now: () => now })
    const second = store.sampleOpportunities[1]

    const secondMarkup = renderAnalyzeAt(store, now, `/analyze?opportunity=${second.id}`)
    expect(secondMarkup).toContain(second.title)
    expect(secondMarkup).not.toMatch(/\d+%/)

    const missingMarkup = renderAnalyzeAt(store, now, '/analyze?opportunity=unknown-id')
    expect(missingMarkup).toContain('Opportunity not found. Choose an opportunity to view its assessment.')
  })

  it('reflects baseline plan, unverified claim invariance, linked evidence, and reassessment diff (Golden Path)', () => {
    const now = new Date('2026-11-29T12:00:00')
    const store = createCareerkuState({ now: () => now })
    const first = store.sampleOpportunities[0]

    // Start plan (baseline)
    store.startPlan(first.id)
    const afterStart = renderAnalyzeAt(store, now, `/analyze?opportunity=${first.id}`)
    expect(afterStart).toContain('Preparation plan started.')

    // Adding a claimed skill without evidence does NOT mark Testing (Vitest/Jest) as Supported
    store.addClaimedSkill('Testing (Vitest/Jest)')
    const afterClaim = renderAnalyzeAt(store, now, `/analyze?opportunity=${first.id}`)
    expect(afterClaim).toContain('Evidence needed: you claim Testing (Vitest/Jest)')

    // Adding evidence with a public link closes the gap and reassessment records improved diff
    store.addEvidence({
      type: 'project',
      title: 'Vitest Component Suite',
      description: 'Unit and component test coverage for the student portal.',
      url: 'https://github.com/example/vitest-suite',
      skills: ['Testing (Vitest/Jest)'],
    })
    const { changes } = store.reassess(first.id)
    expect(changes.some((change) => change.to === 'supported' && change.direction === 'improved')).toBe(true)

    const afterReassess = renderAnalyzeAt(store, now, `/analyze?opportunity=${first.id}`)
    expect(afterReassess).toContain('Vitest Component Suite')
    expect(afterReassess).toContain('gaps closed since baseline')
  })
})
