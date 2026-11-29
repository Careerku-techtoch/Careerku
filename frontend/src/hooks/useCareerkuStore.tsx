import {
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from 'react'
import type { ToastMessage } from '@/types'
import { CareerkuContext, type CareerkuContextValue } from './careerkuContext'
import { assessOpportunities, createCareerkuState } from './careerkuState'

export function CareerkuProvider({ children }: { children: ReactNode }) {
  const [store] = useState(createCareerkuState)
  const { profile, customOpportunities, plans, snapshots, selectedOpportunityId, theme, assessedAt } =
    useSyncExternalStore(store.subscribe, store.getState, store.getState)
  const [toast, setToast] = useState<ToastMessage | null>(null)
  const toastTimerRef = useRef<number | null>(null)

  const opportunities = useMemo(
    () => [...store.sampleOpportunities, ...customOpportunities],
    [store, customOpportunities],
  )
  const assessments = useMemo(
    () => assessOpportunities(opportunities, profile, assessedAt),
    [opportunities, profile, assessedAt],
  )
  const selectedOpportunity = opportunities.find((item) => item.id === selectedOpportunityId) ?? null

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark')
  }, [theme])

  useEffect(() => () => {
    if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current)
  }, [])

  const actions = useMemo(() => {
    function dismissToast(): void {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current)
        toastTimerRef.current = null
      }
      setToast(null)
    }

    function showToast(title: string, description?: string, tone: 'success' | 'info' = 'success'): void {
      if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current)
      setToast({ id: String(Date.now()), title, description, tone })
      toastTimerRef.current = window.setTimeout(dismissToast, 3600)
    }

    return {
      updateProfile: (patch: Parameters<typeof store.updateProfile>[0]) => {
        store.updateProfile(patch)
        showToast('Profile updated')
      },
      addClaimedSkill: (skill: string) => {
        if (store.addClaimedSkill(skill)) {
          showToast('Skill added as a claim. Add evidence to support it.')
        }
      },
      removeClaimedSkill: store.removeClaimedSkill,
      addEvidence: store.addEvidence,
      updateEvidence: store.updateEvidence,
      removeEvidence: store.removeEvidence,
      addExtractedOpportunity: store.addExtractedOpportunity,
      removeCustomOpportunity: store.removeCustomOpportunity,
      startPlan: store.startPlan,
      reassess: store.reassess,
      openOpportunityDetail: (opportunityId: string) => store.selectOpportunity(opportunityId),
      closeOpportunityDetail: () => store.selectOpportunity(null),
      setTheme: store.setTheme,
      showToast,
      dismissToast,
      resetToSample: store.resetToSample,
      clearProfile: store.clearProfile,
      deleteAllLocalData: () => {
        store.deleteAllLocalData()
        dismissToast()
      },
    }
  }, [store])

  const value = useMemo<CareerkuContextValue>(() => ({
    ...actions,
    profile,
    opportunities,
    assessments,
    plans,
    snapshots,
    selectedOpportunity,
    theme,
    toast,
  }), [actions, profile, opportunities, assessments, plans, snapshots, selectedOpportunity, theme, toast])

  return <CareerkuContext.Provider value={value}>{children}</CareerkuContext.Provider>
}
