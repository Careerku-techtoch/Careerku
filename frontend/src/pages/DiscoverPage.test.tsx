import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'
import { assessOpportunity } from '@/domain/assessment'
import { CareerkuContext, type CareerkuContextValue } from '@/hooks/careerkuContext'
import { createCareerkuState } from '@/hooks/careerkuState'
import { DiscoverPage } from './DiscoverPage'

describe('DiscoverPage render', () => {
  it('renders Opportunities heading, Add opportunity trigger, and sample cards without match score', () => {
    const now = new Date('2026-11-29T12:00:00')
    const store = createCareerkuState({ now: () => now })
    const assessments = Object.fromEntries(
      store.sampleOpportunities.map((opportunity) => [
        opportunity.id,
        assessOpportunity({ opportunity, profile: store.getState().profile, now }),
      ]),
    )

    const context: CareerkuContextValue = {
      ...store,
      ...store.getState(),
      opportunities: store.sampleOpportunities,
      assessments,
      selectedOpportunity: null,
      openOpportunityDetail: store.selectOpportunity,
      closeOpportunityDetail: () => store.selectOpportunity(null),
      toast: null,
      showToast: vi.fn(),
      dismissToast: vi.fn(),
    }

    const markup = renderToStaticMarkup(
      <CareerkuContext.Provider value={context}>
        <DiscoverPage />
      </CareerkuContext.Provider>,
    )

    expect(markup).toContain('Opportunities')
    expect(markup).toContain('Add opportunity')
    expect(markup).toContain('Showing 4 internships')
    expect(markup).not.toContain('Match Score')
  })
})
