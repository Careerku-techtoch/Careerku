import { afterEach, describe, expect, it, vi } from 'vitest'
import { ZodError } from 'zod'
import { ACTIVE_CATEGORIES, isActiveCategory } from '@/config/scope'
import { deriveActionTasks } from '@/domain/actions'
import type { Opportunity } from '@/domain/types'
import { SAMPLE_STUDENT_PROFILE } from '@/services/sampleData'
import { assessOpportunities, createCareerkuState } from './careerkuState'

const PROFILE_KEY = 'careerku_profile_v3'
const CUSTOM_OPPORTUNITIES_KEY = 'careerku_custom_opps_v1'
const PLANS_KEY = 'careerku_plans_v1'
const SNAPSHOTS_KEY = 'careerku_snapshots_v1'
const THEME_KEY = 'careerku_theme_v1'
const FRONTEND_ID = 'sample-frontend-intern'
const BACKEND_ID = 'sample-backend-intern'
const NOW = new Date('2026-11-29T07:00:00.000Z')

function installStorage(initial: Record<string, string> = {}) {
  const entries = new Map(Object.entries(initial))
  const storage = {
    get length() {
      return entries.size
    },
    key: (index: number) => [...entries.keys()][index] ?? null,
    getItem: (key: string) => entries.get(key) ?? null,
    setItem: vi.fn((key: string, value: string) => { entries.set(key, value) }),
    removeItem: (key: string) => { entries.delete(key) },
  }
  vi.stubGlobal('window', { localStorage: storage })
  return { entries, storage }
}

function createStore() {
  let id = 0
  return createCareerkuState({ now: () => NOW, createId: () => String(++id) })
}

type Store = ReturnType<typeof createStore>

function assess(store: Store) {
  const { profile, customOpportunities, assessedAt } = store.getState()
  return assessOpportunities([...store.sampleOpportunities, ...customOpportunities], profile, assessedAt)
}

function skillResult(store: Store, skill: string) {
  const opportunity = store.sampleOpportunities.find(({ id }) => id === FRONTEND_ID)
  const requirement = opportunity?.requirementItems.find(
    ({ criterion }) => criterion.kind === 'skill' && criterion.skill === skill,
  )
  return assess(store)[FRONTEND_ID].results.find(({ requirementId }) => requirementId === requirement?.id)
}

function addFixtureOpportunity(store: Store): Opportunity {
  const { id: _sampleId, ...sample } = store.sampleOpportunities[0]
  return store.addExtractedOpportunity({ ...sample, title: 'Extracted Fixture', origin: 'fixture' })
}

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('opportunity scope', () => {
  it('enables internships and exposes both sample and custom internship assessments', () => {
    installStorage()
    const store = createStore()
    const custom = addFixtureOpportunity(store)

    expect(ACTIVE_CATEGORIES).toEqual(['internship'])
    expect(isActiveCategory('internship')).toBe(true)
    expect(isActiveCategory('competition')).toBe(false)
    expect(isActiveCategory('scholarship')).toBe(false)
    expect(store.sampleOpportunities).toHaveLength(4)
    expect([...store.sampleOpportunities, custom].every(({ category }) => isActiveCategory(category)))
      .toBe(true)
    expect(store.getState().customOpportunities).toEqual([custom])
    expect(assess(store)[custom.id].opportunityId).toBe(custom.id)
  })

  it('hydrates valid internships alongside inactive records without exposing the inactive records', () => {
    const { entries, storage } = installStorage()
    const custom = addFixtureOpportunity(createStore())
    const inactive = [
      { ...custom, id: 'inactive-competition', category: 'competition' },
      { ...custom, id: 'inactive-scholarship', category: 'scholarship' },
    ]
    entries.set(CUSTOM_OPPORTUNITIES_KEY, JSON.stringify([inactive[0], custom, inactive[1]]))
    storage.setItem.mockClear()

    const store = createStore()
    expect(store.getState().customOpportunities).toEqual([custom])
    expect(Object.keys(assess(store))).toEqual([...store.sampleOpportunities.map(({ id }) => id), custom.id])
    for (const { id } of inactive) {
      store.selectOpportunity(id)
      store.startPlan(id)
      expect(store.getState().selectedOpportunityId).toBeNull()
      expect(store.getState().plans).not.toHaveProperty(id)
    }
    expect(storage.setItem).not.toHaveBeenCalled()
  })

  it.each(['competition', 'scholarship'])('rejects a custom %s before changing state or storage', (category) => {
    const { storage } = installStorage()
    const store = createStore()
    const { id: _sampleId, ...draft } = store.sampleOpportunities[0]
    const initial = store.getState()
    Reflect.set(draft, 'category', category)

    expect(() => store.addExtractedOpportunity(draft)).toThrow('Opportunity category is not active.')
    expect(store.getState()).toBe(initial)
    expect(storage.setItem).not.toHaveBeenCalled()
  })

  it('still validates the full shape of active opportunities on load and add', () => {
    const { storage } = installStorage({
      [CUSTOM_OPPORTUNITIES_KEY]: JSON.stringify([{ category: 'internship', title: 'Incomplete' }]),
    })
    const store = createStore()
    const { id: _sampleId, ...draft } = store.sampleOpportunities[0]
    Reflect.set(draft, 'title', null)

    expect(store.getState().customOpportunities).toEqual([])
    expect(() => store.addExtractedOpportunity(draft)).toThrow(ZodError)
    expect(store.getState().customOpportunities).toEqual([])
    expect(storage.setItem).not.toHaveBeenCalled()
  })
})

describe('assessment and profile changes', () => {
  it('derives assessments per opportunity and applies a formal profile update', () => {
    installStorage()
    const store = createStore()

    expect(Object.keys(assess(store))).toEqual(store.sampleOpportunities.map(({ id }) => id))
    expect(assess(store)[FRONTEND_ID].summary.formal.meets).toBe(3)
    expect(assess(store)[BACKEND_ID].summary.formal.doesNotMeet).toBe(1)

    store.updateProfile({ gpa: null })
    expect(assess(store)[FRONTEND_ID].summary.formal.unableToAssess).toBe(1)
    expect(createStore().getState().profile.gpa).toBeNull()
  })

  it('deduplicates skill aliases and never supports a skill based on a claim alone', () => {
    installStorage()
    const store = createStore()
    const skill = 'Testing (Vitest/Jest)'

    expect(skillResult(store, skill)?.status).toBe('not_stated')
    expect(store.addClaimedSkill('  Vitest  ')).toBe(true)
    expect(store.addClaimedSkill('Jest')).toBe(false)
    expect(skillResult(store, skill)?.status).toBe('evidence_needed')
    expect(createStore().getState().profile.claimedSkills).toContain('Vitest')

    store.removeClaimedSkill('Jest')
    expect(skillResult(store, skill)?.status).toBe('not_stated')
  })

  it('reassesses when evidence is added, edited, or removed', () => {
    installStorage()
    const store = createStore()
    const skill = 'Testing (Vitest/Jest)'
    store.addClaimedSkill('Vitest')

    const item = store.addEvidence({
      type: 'project', title: 'Unit tests', description: 'Wrote unit tests.', skills: ['Vitest'],
    })
    expect(item).toMatchObject({ addedAt: NOW.toISOString(), skills: ['Vitest'] })
    expect(skillResult(store, skill)?.status).toBe('partial')

    store.updateEvidence(item.id, { url: 'https://example.com/tests' })
    expect(skillResult(store, skill)).toMatchObject({ status: 'supported', evidenceIds: [item.id] })
    expect(createStore().getState().profile.evidence[0]).toMatchObject({
      id: item.id, addedAt: item.addedAt, url: 'https://example.com/tests',
    })

    store.updateEvidence(item.id, { url: undefined })
    expect(skillResult(store, skill)?.status).toBe('partial')
    store.removeEvidence(item.id)
    expect(skillResult(store, skill)?.status).toBe('evidence_needed')
    expect(createStore().getState().profile.evidence.some(({ id }) => id === item.id)).toBe(false)
  })
})

describe('action plans and reassessment', () => {
  it('publishes a baseline and plan together, preserves the baseline, and derives completed actions', () => {
    const { storage } = installStorage()
    const store = createStore()
    const observed = vi.fn(() => store.getState())
    const unsubscribe = store.subscribe(observed)

    store.startPlan(FRONTEND_ID)
    const original = store.getState()
    const [baseline] = original.snapshots
    expect(observed).toHaveBeenCalledTimes(1)
    expect(observed.mock.results[0].value).toBe(original)
    expect(original.plans[FRONTEND_ID]).toEqual({
      opportunityId: FRONTEND_ID, startedAt: baseline.at, baselineSnapshotId: baseline.id,
    })
    expect(baseline.label).toBe('baseline')
    expect(storage.setItem.mock.calls.map(([key]) => key)).toEqual([SNAPSHOTS_KEY, PLANS_KEY])
    unsubscribe()

    const evidence = store.addEvidence({
      type: 'project', title: 'Git history', description: 'Reviewed Git changes.', skills: ['Git'],
      url: 'https://example.com/git-history',
    })
    const git = skillResult(store, 'Git')
    const opportunity = store.sampleOpportunities.find(({ id }) => id === FRONTEND_ID)
    if (!opportunity) throw new Error('Missing frontend sample opportunity')
    const { tasks } = deriveActionTasks({
      opportunity,
      current: assess(store)[FRONTEND_ID],
      profile: store.getState().profile,
      baseline: baseline.entries,
    })
    expect(tasks.find(({ requirementId }) => requirementId === git?.requirementId)).toMatchObject({
      state: 'done', satisfiedByEvidenceId: evidence.id,
    })

    store.startPlan(FRONTEND_ID)
    expect(store.getState().plans).toBe(original.plans)
    expect(store.getState().snapshots).toBe(original.snapshots)
    expect(observed).toHaveBeenCalledTimes(1)
    const diff = { changes: [{
      requirementId: git?.requirementId, from: 'evidence_needed', to: 'supported', direction: 'improved',
    }] }
    expect(store.reassess(FRONTEND_ID)).toEqual(diff)
    expect(store.reassess(FRONTEND_ID)).toEqual(diff)
    const reloaded = createStore().getState()
    expect(reloaded.plans).toEqual(original.plans)
    expect(reloaded.snapshots.map(({ label }) => label)).toEqual(['baseline', 'reassessment', 'reassessment'])
  })

  it('uses the previous snapshot of the same opportunity when no valid baseline exists', () => {
    installStorage({ [PLANS_KEY]: JSON.stringify({ [FRONTEND_ID]: {
      opportunityId: FRONTEND_ID, startedAt: NOW.toISOString(), baselineSnapshotId: 'missing',
    } }) })
    const store = createStore()

    expect(store.reassess(FRONTEND_ID)).toEqual({ changes: [] })
    store.addClaimedSkill('Vitest')
    expect(store.reassess(BACKEND_ID)).toEqual({ changes: [] })
    expect(store.reassess(FRONTEND_ID)).toEqual({ changes: [{
      requirementId: skillResult(store, 'Testing (Vitest/Jest)')?.requirementId,
      from: 'not_stated', to: 'evidence_needed', direction: 'improved',
    }] })
    expect(store.reassess(FRONTEND_ID)).toEqual({ changes: [] })
    expect(store.getState().snapshots.every(({ label }) => label === 'reassessment')).toBe(true)
  })

  it('ignores missing opportunities and repairs a plan whose baseline is missing', () => {
    installStorage({ [PLANS_KEY]: JSON.stringify({ [FRONTEND_ID]: {
      opportunityId: FRONTEND_ID, startedAt: NOW.toISOString(), baselineSnapshotId: 'missing',
    } }) })
    const store = createStore()
    const initial = store.getState()

    expect(initial.plans).toEqual({})
    store.startPlan('unknown')
    expect(store.reassess('unknown')).toEqual({ changes: [] })
    expect(store.getState()).toBe(initial)

    store.startPlan(FRONTEND_ID)
    const repaired = store.getState()
    expect(repaired.plans[FRONTEND_ID].baselineSnapshotId).toBe(repaired.snapshots[0].id)
    expect(repaired.snapshots[0]).toMatchObject({ label: 'baseline', opportunityId: FRONTEND_ID })
  })

  it('keeps the in-memory plan consistent and ignores a partial storage write on reload', () => {
    const { entries, storage } = installStorage()
    storage.setItem.mockImplementation((key, value) => {
      if (key === SNAPSHOTS_KEY) throw new DOMException('Storage quota exceeded', 'QuotaExceededError')
      entries.set(key, value)
    })
    const store = createStore()

    store.startPlan(FRONTEND_ID)

    const current = store.getState()
    expect(current.plans[FRONTEND_ID].baselineSnapshotId).toBe(current.snapshots[0].id)
    expect(entries.has(PLANS_KEY)).toBe(true)
    expect(createStore().getState().plans).toEqual({})
  })
})

describe('persistence and data removal', () => {
  it('ignores legacy v2 data and falls back when stored v3 slices are invalid', () => {
    const { storage } = installStorage({
      careerku_profile_v2: '{"name":"Legacy Student","skills":["React"]}',
      careerku_tracked_v2: '[]',
      [PROFILE_KEY]: '{"name":"Incomplete"}',
      [CUSTOM_OPPORTUNITIES_KEY]: '[{"category":"competition"}]',
      [PLANS_KEY]: 'not-json',
      [SNAPSHOTS_KEY]: '[{"label":"unknown"}]',
      [THEME_KEY]: '"dark"',
    })
    const store = createStore()

    expect(store.getState()).toEqual({
      profile: SAMPLE_STUDENT_PROFILE, customOpportunities: [], plans: {}, snapshots: [],
      selectedOpportunityId: null, theme: 'dark', assessedAt: NOW,
    })
    expect(storage.setItem).not.toHaveBeenCalled()
  })

  it('keeps custom opportunity metadata and removes its associated plan and history', () => {
    installStorage()
    const store = createStore()
    const custom = addFixtureOpportunity(store)
    store.selectOpportunity(custom.id)
    store.startPlan(custom.id)
    store.reassess(custom.id)
    store.startPlan(FRONTEND_ID)

    expect(createStore().getState().customOpportunities).toEqual([custom])
    expect(custom).toMatchObject({ origin: 'fixture', title: 'Extracted Fixture' })
    expect(assess(store)[custom.id].opportunityId).toBe(custom.id)

    store.removeCustomOpportunity(custom.id)
    const next = createStore().getState()
    expect(store.getState().selectedOpportunityId).toBeNull()
    expect(next.customOpportunities).toEqual([])
    expect(Object.keys(next.plans)).toEqual([FRONTEND_ID])
    expect(next.snapshots.map(({ opportunityId }) => opportunityId)).toEqual([FRONTEND_ID])
  })

  it('clears only the profile, while resetToSample also clears custom data and preserves the theme', () => {
    installStorage()
    const store = createStore()
    const custom = addFixtureOpportunity(store)
    store.startPlan(custom.id)
    store.setTheme('dark')

    store.clearProfile()
    const cleared = createStore().getState()
    expect(cleared.profile).toMatchObject({ isSample: false, gpa: null, semester: null, evidence: [] })
    expect(cleared.customOpportunities).toHaveLength(1)
    expect(cleared.snapshots).toHaveLength(1)

    store.resetToSample()
    expect(createStore().getState()).toEqual({
      profile: SAMPLE_STUDENT_PROFILE, customOpportunities: [], plans: {}, snapshots: [],
      selectedOpportunityId: null, theme: 'dark', assessedAt: NOW,
    })
  })

  it('deletes all Careerku keys, resets in memory, and does not re-create deleted keys', () => {
    const { entries, storage } = installStorage({
      careerku_profile_v2: '{"name":"Legacy"}',
      careerku_tracked_v2: '[]',
      careerku_future_key: 'true',
      other_app: '"preserve"',
    })
    const store = createStore()
    const custom = addFixtureOpportunity(store)
    store.updateProfile({ name: 'Saved Student' })
    store.startPlan(custom.id)
    store.selectOpportunity(custom.id)
    store.setTheme('dark')
    storage.setItem.mockClear()

    store.deleteAllLocalData()

    expect([...entries]).toEqual([['other_app', '"preserve"']])
    const defaults = createStore().getState()
    expect(store.getState()).toEqual(defaults)
    expect(defaults).toMatchObject({ profile: SAMPLE_STUDENT_PROFILE, theme: 'light' })
    expect(storage.setItem).not.toHaveBeenCalled()
  })

  it('resets in-memory state even when the browser blocks persistent deletion', () => {
    const { entries, storage } = installStorage()
    const store = createStore()
    store.updateProfile({ name: 'Saved Student' })
    storage.removeItem = () => { throw new DOMException('Access denied', 'SecurityError') }
    storage.setItem.mockClear()

    expect(() => store.deleteAllLocalData()).not.toThrow()
    expect(store.getState().profile).toEqual(SAMPLE_STUDENT_PROFILE)
    expect(entries.has(PROFILE_KEY)).toBe(true)
    expect(storage.setItem).not.toHaveBeenCalled()
  })
})
