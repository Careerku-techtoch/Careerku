import { MOCK_OPPORTUNITIES } from '@/services/mockData'
import { NON_INTERNSHIP_MOCK_OPPORTUNITIES } from '../mockData.nonInternship'
import type { TrackedApplication } from './types.legacy'

export const LEGACY_OPPORTUNITIES = [...MOCK_OPPORTUNITIES, ...NON_INTERNSHIP_MOCK_OPPORTUNITIES]

export function createInitialTrackedApplications(): TrackedApplication[] {
  const gotoOpp = LEGACY_OPPORTUNITIES.find((item) => item.id === 'opp-goto-fe')
  const biOpp = LEGACY_OPPORTUNITIES.find((item) => item.id === 'opp-beasiswa-bi')
  const gemastikOpp = LEGACY_OPPORTUNITIES.find((item) => item.id === 'opp-gemastik-rpl')

  const initial: TrackedApplication[] = []

  if (gotoOpp) {
    initial.push({
      opportunityId: gotoOpp.id,
      status: 'preparing',
      savedAt: '2026-11-20T10:00:00+07:00',
      updatedAt: '2026-11-22T15:30:00+07:00',
      documents: gotoOpp.defaultDocuments.map((doc, idx) => ({
        ...doc,
        completed: idx < 2,
      })),
      notes: 'Add Vitest unit tests to the portfolio repo before submitting.',
      cvDraftNote: 'Updated Lab Assistantship and Student Association portal metrics.',
      motivationLetterDraft:
        'I am excited to apply for the Frontend Software Engineer Intern role at GoTo Financial because I enjoy crafting fast, accessible web interfaces...',
    })
  }

  if (biOpp) {
    initial.push({
      opportunityId: biOpp.id,
      status: 'saved',
      savedAt: '2026-11-21T14:15:00+07:00',
      updatedAt: '2026-11-21T14:15:00+07:00',
      documents: biOpp.defaultDocuments.map((doc, idx) => ({
        ...doc,
        completed: idx === 0,
      })),
      notes: 'Schedule faculty advisor signature for recommendation letter this week.',
      cvDraftNote: '',
      motivationLetterDraft: '',
    })
  }

  if (gemastikOpp) {
    initial.push({
      opportunityId: gemastikOpp.id,
      status: 'applied',
      savedAt: '2026-11-18T09:00:00+07:00',
      updatedAt: '2026-11-22T19:00:00+07:00',
      documents: gemastikOpp.defaultDocuments.map((doc) => ({
        ...doc,
        completed: true,
      })),
      notes: 'Proposal PDF and demo video uploaded to the campus submission portal.',
      cvDraftNote: 'Full 3-member team confirmed (Frontend, Backend, UI/UX).',
      motivationLetterDraft: '',
    })
  }

  return initial
}
