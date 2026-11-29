import { z } from 'zod'
import { isActiveCategory } from '@/config/scope'
import { assessOpportunity } from '@/domain/assessment'
import {
  actionPlanSchema,
  assessmentSnapshotSchema,
  evidenceItemSchema,
  opportunitySchema,
  studentProfileSchema,
} from '@/domain/schemas'
import { skillsMatch } from '@/domain/skills'
import { diffEntries, toSnapshotEntries } from '@/domain/snapshots'
import type {
  ActionPlan,
  AssessmentResult,
  AssessmentSnapshot,
  Opportunity,
  RequirementChange,
  StudentProfile,
} from '@/domain/types'
import { createSampleOpportunities, SAMPLE_STUDENT_PROFILE } from '@/services/sampleData'
import { loadJson, removeAllCareerkuKeys, saveJson } from '@/services/storage'
import type { EvidenceDraft, ProfileUpdate, ThemeMode } from './careerkuContext'

const PROFILE_KEY = 'careerku_profile_v3'
const CUSTOM_OPPORTUNITIES_KEY = 'careerku_custom_opps_v1'
const PLANS_KEY = 'careerku_plans_v1'
const SNAPSHOTS_KEY = 'careerku_snapshots_v1'
const THEME_KEY = 'careerku_theme_v1'

const customOpportunitiesSchema = z.array(opportunitySchema)
const storedCategorySchema = z.object({ category: z.string() })
const storedCustomOpportunitiesSchema = z.preprocess((value) => {
  if (!Array.isArray(value)) return value

  // Discard inactive records before validating the remaining persisted opportunities.
  return value.filter((item: unknown) => {
    const result = storedCategorySchema.safeParse(item)
    return !result.success || isActiveCategory(result.data.category)
  })
}, customOpportunitiesSchema)
const plansSchema = z.record(z.string(), actionPlanSchema)
const snapshotsSchema = z.array(assessmentSnapshotSchema)
const themeSchema = z.enum(['light', 'dark'])
const profileUpdateSchema = studentProfileSchema.pick({
  name: true,
  email: true,
  university: true,
  major: true,
  semester: true,
  gpa: true,
  interests: true,
}).partial()

interface CareerkuState {
  profile: StudentProfile
  customOpportunities: Opportunity[]
  plans: Record<string, ActionPlan>
  snapshots: AssessmentSnapshot[]
  selectedOpportunityId: string | null
  theme: ThemeMode
  assessedAt: Date
}

function createDefaults(assessedAt: Date): CareerkuState {
  return {
    profile: studentProfileSchema.parse(SAMPLE_STUDENT_PROFILE),
    customOpportunities: [],
    plans: {},
    snapshots: [],
    selectedOpportunityId: null,
    theme: 'light',
    assessedAt,
  }
}

function loadState(sampleOpportunities: Opportunity[], assessedAt: Date): CareerkuState {
  const defaults = createDefaults(assessedAt)
  const opportunityIds = new Set(sampleOpportunities.map(({ id }) => id))
  const customOpportunities = loadJson(CUSTOM_OPPORTUNITIES_KEY, storedCustomOpportunitiesSchema, [])
    .filter(({ id }) => {
      if (opportunityIds.has(id)) return false
      opportunityIds.add(id)
      return true
    })

  const loaded: CareerkuState = {
    ...defaults,
    profile: loadJson(PROFILE_KEY, studentProfileSchema, defaults.profile),
    customOpportunities,
    plans: loadJson(PLANS_KEY, plansSchema, {}),
    snapshots: loadJson(SNAPSHOTS_KEY, snapshotsSchema, [])
      .filter(({ opportunityId }) => opportunityIds.has(opportunityId)),
    theme: loadJson(THEME_KEY, themeSchema, defaults.theme),
  }

  // The plan and its snapshots are stored separately and one write can fail.
  return {
    ...loaded,
    plans: Object.fromEntries(Object.entries(loaded.plans).filter(([opportunityId]) =>
      Boolean(findBaseline(loaded, opportunityId)),
    )),
  }
}

function saveChanges(previous: CareerkuState, next: CareerkuState): void {
  if (previous.profile !== next.profile) {
    saveJson(PROFILE_KEY, studentProfileSchema.parse(next.profile))
  }
  if (previous.customOpportunities !== next.customOpportunities) {
    saveJson(CUSTOM_OPPORTUNITIES_KEY, customOpportunitiesSchema.parse(next.customOpportunities))
  }
  // Write the baseline before writing the plan that references it.
  if (previous.snapshots !== next.snapshots) {
    saveJson(SNAPSHOTS_KEY, snapshotsSchema.parse(next.snapshots))
  }
  if (previous.plans !== next.plans) {
    saveJson(PLANS_KEY, plansSchema.parse(next.plans))
  }
  if (previous.theme !== next.theme) {
    saveJson(THEME_KEY, themeSchema.parse(next.theme))
  }
}

function findBaseline(state: CareerkuState, opportunityId: string): AssessmentSnapshot | undefined {
  const plan = Object.hasOwn(state.plans, opportunityId) ? state.plans[opportunityId] : undefined
  if (!plan || plan.opportunityId !== opportunityId) return undefined

  return state.snapshots.find((snapshot) =>
    snapshot.id === plan.baselineSnapshotId &&
    snapshot.opportunityId === opportunityId &&
    snapshot.label === 'baseline',
  )
}

export function createCareerkuState({
  now = () => new Date(),
  createId = () => crypto.randomUUID(),
}: { now?: () => Date; createId?: () => string } = {}) {
  const initializedAt = now()
  const sampleOpportunities = createSampleOpportunities(initializedAt)
    .filter(({ category }) => isActiveCategory(category))
  let state = loadState(sampleOpportunities, initializedAt)
  const listeners = new Set<() => void>()

  const getState = () => state
  const subscribe = (listener: () => void) => {
    listeners.add(listener)
    return () => { listeners.delete(listener) }
  }

  function publish(next: CareerkuState, persist = true): void {
    const assessmentChanged = next.profile !== state.profile || next.customOpportunities !== state.customOpportunities
    if (persist) saveChanges(state, next)
    state = assessmentChanged ? { ...next, assessedAt: now() } : next
    for (const listener of listeners) listener()
  }

  function updateProfileState(profile: StudentProfile): void {
    publish({ ...state, profile })
  }

  function updateProfile(patch: ProfileUpdate): void {
    updateProfileState(studentProfileSchema.parse({ ...state.profile, ...profileUpdateSchema.parse(patch) }))
  }

  function addClaimedSkill(skill: string): boolean {
    const trimmed = skill.trim()
    const { claimedSkills } = state.profile
    if (!trimmed || claimedSkills.some((claim) => skillsMatch(claim, trimmed))) return false

    updateProfileState({ ...state.profile, claimedSkills: [...claimedSkills, trimmed] })
    return true
  }

  function removeClaimedSkill(skill: string): void {
    const { claimedSkills } = state.profile
    const nextClaims = claimedSkills.filter((claim) => !skillsMatch(claim, skill))
    if (nextClaims.length === claimedSkills.length) return

    updateProfileState({ ...state.profile, claimedSkills: nextClaims })
  }

  function addEvidence(draft: EvidenceDraft) {
    const item = evidenceItemSchema.parse({ ...draft, id: `evidence-${createId()}`, addedAt: now().toISOString() })
    updateProfileState({ ...state.profile, evidence: [item, ...state.profile.evidence] })
    return item
  }

  function updateEvidence(id: string, patch: Partial<EvidenceDraft>): void {
    const { evidence } = state.profile
    const current = evidence.find((item) => item.id === id)
    if (!current) return

    const updated = evidenceItemSchema.parse({ ...current, ...patch, id: current.id, addedAt: current.addedAt })
    updateProfileState({ ...state.profile, evidence: evidence.map((item) => item.id === id ? updated : item) })
  }

  function removeEvidence(id: string): void {
    const { evidence } = state.profile
    const nextEvidence = evidence.filter((item) => item.id !== id)
    if (nextEvidence.length === evidence.length) return

    updateProfileState({ ...state.profile, evidence: nextEvidence })
  }

  function findOpportunity(id: string): Opportunity | undefined {
    return sampleOpportunities.find((item) => item.id === id) ?? state.customOpportunities.find((item) => item.id === id)
  }

  function addExtractedOpportunity(draft: Omit<Opportunity, 'id'>): Opportunity {
    if (!isActiveCategory(draft.category)) throw new Error('Opportunity category is not active.')

    const opportunity = opportunitySchema.parse({ ...draft, id: `custom-${createId()}` })
    publish({ ...state, customOpportunities: [...state.customOpportunities, opportunity] })
    return opportunity
  }

  function removeCustomOpportunity(id: string): void {
    const customOpportunities = state.customOpportunities.filter((item) => item.id !== id)
    if (customOpportunities.length === state.customOpportunities.length) return

    const plans = { ...state.plans }
    delete plans[id]
    publish({
      ...state,
      customOpportunities,
      plans,
      snapshots: state.snapshots.filter((snapshot) => snapshot.opportunityId !== id),
      selectedOpportunityId: state.selectedOpportunityId === id ? null : state.selectedOpportunityId,
    })
  }

  function makeSnapshot(opportunity: Opportunity, label: AssessmentSnapshot['label']): AssessmentSnapshot {
    const result = assessOpportunity({ opportunity, profile: state.profile, now: now() })
    return {
      id: `snapshot-${createId()}`,
      opportunityId: opportunity.id,
      at: result.computedAt,
      label,
      entries: toSnapshotEntries(result),
    }
  }

  function startPlan(opportunityId: string): void {
    const opportunity = findOpportunity(opportunityId)
    if (!opportunity || findBaseline(state, opportunityId)) return

    const baseline = makeSnapshot(opportunity, 'baseline')
    publish({
      ...state,
      plans: {
        ...state.plans,
        [opportunityId]: { opportunityId, startedAt: baseline.at, baselineSnapshotId: baseline.id },
      },
      snapshots: [...state.snapshots, baseline],
    })
  }

  function reassess(opportunityId: string): { changes: RequirementChange[] } {
    const opportunity = findOpportunity(opportunityId)
    if (!opportunity) return { changes: [] }

    const previous = findBaseline(state, opportunityId) ?? state.snapshots.findLast(
      (snapshot) => snapshot.opportunityId === opportunityId,
    )
    const snapshot = makeSnapshot(opportunity, 'reassessment')
    const changes = previous ? diffEntries(previous.entries, snapshot.entries) : []
    publish({ ...state, snapshots: [...state.snapshots, snapshot] })
    return { changes }
  }

  function selectOpportunity(id: string | null): void {
    const selectedOpportunityId = id !== null && findOpportunity(id) ? id : null
    if (selectedOpportunityId !== state.selectedOpportunityId) {
      publish({ ...state, selectedOpportunityId }, false)
    }
  }

  function setTheme(theme: ThemeMode): void {
    if (theme !== state.theme) publish({ ...state, theme: themeSchema.parse(theme) })
  }

  function resetToSample(): void {
    publish({ ...createDefaults(state.assessedAt), theme: state.theme })
  }

  function clearProfile(): void {
    updateProfileState({
      name: '',
      email: '',
      university: '',
      major: '',
      semester: null,
      gpa: null,
      claimedSkills: [],
      interests: [],
      evidence: [],
      isSample: false,
    })
  }

  function deleteAllLocalData(): void {
    removeAllCareerkuKeys()
    publish(createDefaults(state.assessedAt), false)
  }

  return {
    getState,
    subscribe,
    sampleOpportunities,
    updateProfile,
    addClaimedSkill,
    removeClaimedSkill,
    addEvidence,
    updateEvidence,
    removeEvidence,
    addExtractedOpportunity,
    removeCustomOpportunity,
    startPlan,
    reassess,
    selectOpportunity,
    setTheme,
    resetToSample,
    clearProfile,
    deleteAllLocalData,
  }
}

export function assessOpportunities(
  opportunities: Opportunity[],
  profile: StudentProfile,
  now: Date,
): Record<string, AssessmentResult> {
  return Object.fromEntries(opportunities.map((opportunity) => [
    opportunity.id,
    assessOpportunity({ opportunity, profile, now }),
  ]))
}
