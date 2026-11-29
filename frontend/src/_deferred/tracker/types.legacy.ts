import type { Opportunity } from '@/types'

export type ApplicationStatus = 'saved' | 'preparing' | 'applied' | 'interview'

export type DocumentChecklistTemplate = Opportunity['defaultDocuments'][number]

export interface DocumentChecklistItem extends DocumentChecklistTemplate {
  completed: boolean
}

export interface TrackedApplication {
  opportunityId: string
  status: ApplicationStatus
  savedAt: string
  updatedAt: string
  documents: DocumentChecklistItem[]
  notes: string
  cvDraftNote: string
  motivationLetterDraft: string
}
