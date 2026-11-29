import { useCallback, useEffect, useMemo, useState } from 'react'
import { loadJson, saveJson } from '@/services/storage'
import type { EnrichedOpportunity, StudentProfile, ToastMessage } from '@/types'
import { evaluateOpportunityMatch } from '../matching.legacy'
import { createInitialTrackedApplications, LEGACY_OPPORTUNITIES } from './fixtures.legacy'
import { getStatusLabel } from './status.legacy'
import { legacyTrackedApplicationsSchema } from './storageSchemas.legacy'
import type { ApplicationStatus, TrackedApplication } from './types.legacy'

const TRACKED_STORAGE_KEY = 'careerku_tracked_v2'

export function useTrackerState(
  profile: StudentProfile,
  showToast: (title: string, description?: string, tone?: ToastMessage['tone']) => void,
) {
  const [trackedApplications, setTrackedApplications] = useState<TrackedApplication[]>(() =>
    loadJson(TRACKED_STORAGE_KEY, legacyTrackedApplicationsSchema, createInitialTrackedApplications()),
  )

  useEffect(() => {
    saveJson(TRACKED_STORAGE_KEY, trackedApplications)
  }, [trackedApplications])

  const opportunities = useMemo<EnrichedOpportunity[]>(() => {
    return LEGACY_OPPORTUNITIES.map((opportunity) => ({
      ...opportunity,
      match: evaluateOpportunityMatch(opportunity, profile),
    }))
  }, [profile])

  const getTrackedByOpportunityId = useCallback(
    (opportunityId: string) =>
      trackedApplications.find((item) => item.opportunityId === opportunityId),
    [trackedApplications],
  )

  const trackOpportunity = useCallback(
    (opportunityId: string, initialStatus: ApplicationStatus = 'saved') => {
      const target = LEGACY_OPPORTUNITIES.find((item) => item.id === opportunityId)
      if (!target) return

      setTrackedApplications((prev) => {
        const existing = prev.find((item) => item.opportunityId === opportunityId)
        if (existing) return prev

        const now = new Date().toISOString()
        const nextItem: TrackedApplication = {
          opportunityId,
          status: initialStatus,
          savedAt: now,
          updatedAt: now,
          documents: target.defaultDocuments.map((doc) => ({
            ...doc,
            completed: false,
          })),
          notes: '',
          cvDraftNote: '',
          motivationLetterDraft: '',
        }
        return [nextItem, ...prev]
      })

      showToast(
        'Opportunity saved',
        `Moved to "${getStatusLabel(initialStatus)}" in Tracker`,
      )
    },
    [showToast],
  )

  const untrackOpportunity = useCallback(
    (opportunityId: string) => {
      setTrackedApplications((prev) =>
        prev.filter((item) => item.opportunityId !== opportunityId),
      )
      showToast('Removed from Tracker', 'Opportunity removed from your tracked list.', 'info')
    },
    [showToast],
  )

  const updateApplicationStatus = useCallback(
    (opportunityId: string, status: ApplicationStatus) => {
      setTrackedApplications((prev) =>
        prev.map((item) =>
          item.opportunityId === opportunityId
            ? { ...item, status, updatedAt: new Date().toISOString() }
            : item,
        ),
      )
      showToast('Status updated', `Moved to "${getStatusLabel(status)}"`)
    },
    [showToast],
  )

  const toggleDocumentItem = useCallback((opportunityId: string, documentId: string) => {
    setTrackedApplications((prev) =>
      prev.map((item) => {
        if (item.opportunityId !== opportunityId) return item
        const nextDocs = item.documents.map((doc) =>
          doc.id === documentId ? { ...doc, completed: !doc.completed } : doc,
        )
        const anyCompleted = nextDocs.some((doc) => doc.completed)
        const nextStatus: ApplicationStatus =
          item.status === 'saved' && anyCompleted ? 'preparing' : item.status
        return {
          ...item,
          status: nextStatus,
          documents: nextDocs,
          updatedAt: new Date().toISOString(),
        }
      }),
    )
  }, [])

  const updateApplicationDrafts = useCallback(
    (
      opportunityId: string,
      payload: Partial<Pick<TrackedApplication, 'notes' | 'cvDraftNote' | 'motivationLetterDraft'>>,
    ) => {
      setTrackedApplications((prev) =>
        prev.map((item) =>
          item.opportunityId === opportunityId
            ? { ...item, ...payload, updatedAt: new Date().toISOString() }
            : item,
        ),
      )
    },
    [],
  )

  const resetTracker = useCallback(() => {
    setTrackedApplications(createInitialTrackedApplications())
  }, [])

  return {
    opportunities,
    trackedApplications,
    getTrackedByOpportunityId,
    trackOpportunity,
    untrackOpportunity,
    updateApplicationStatus,
    toggleDocumentItem,
    updateApplicationDrafts,
    resetTracker,
  }
}

export type LegacyTrackerState = ReturnType<typeof useTrackerState>
