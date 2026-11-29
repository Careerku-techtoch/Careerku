import { createContext, useContext } from 'react'
import type {
  ActionPlan,
  AssessmentResult,
  AssessmentSnapshot,
  EvidenceItem,
  Opportunity,
  RequirementChange,
  StudentProfile,
} from '@/domain/types'
import type { ToastMessage } from '@/types'

export type ThemeMode = 'light' | 'dark'
export type ProfileUpdate = Partial<
  Pick<StudentProfile, 'name' | 'email' | 'university' | 'major' | 'semester' | 'gpa' | 'interests'>
>
export type EvidenceDraft = Omit<EvidenceItem, 'id' | 'addedAt'>

export interface CareerkuContextValue {
  profile: StudentProfile
  updateProfile: (patch: ProfileUpdate) => void
  addClaimedSkill: (skill: string) => void
  removeClaimedSkill: (skill: string) => void
  addEvidence: (draft: EvidenceDraft) => EvidenceItem
  updateEvidence: (id: string, patch: Partial<EvidenceDraft>) => void
  removeEvidence: (id: string) => void
  opportunities: Opportunity[]
  assessments: Record<string, AssessmentResult>
  addExtractedOpportunity: (opportunity: Omit<Opportunity, 'id'>) => Opportunity
  removeCustomOpportunity: (id: string) => void
  plans: Record<string, ActionPlan>
  snapshots: AssessmentSnapshot[]
  startPlan: (opportunityId: string) => void
  reassess: (opportunityId: string) => { changes: RequirementChange[] }
  selectedOpportunity: Opportunity | null
  openOpportunityDetail: (opportunityId: string) => void
  closeOpportunityDetail: () => void
  theme: ThemeMode
  setTheme: (mode: ThemeMode) => void
  toast: ToastMessage | null
  showToast: (title: string, description?: string, tone?: 'success' | 'info') => void
  dismissToast: () => void
  resetToSample: () => void
  clearProfile: () => void
  deleteAllLocalData: () => void
}

export const CareerkuContext = createContext<CareerkuContextValue | null>(null)

export function useCareerku(): CareerkuContextValue {
  const ctx = useContext(CareerkuContext)
  if (!ctx) {
    throw new Error('useCareerku must be used inside CareerkuProvider')
  }
  return ctx
}
