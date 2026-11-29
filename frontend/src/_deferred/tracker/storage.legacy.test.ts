import { afterEach, describe, expect, it, vi } from 'vitest'
import { loadJson, saveJson } from '@/services/storage'
import { NON_INTERNSHIP_MOCK_OPPORTUNITIES } from '../mockData.nonInternship'
import { createInitialTrackedApplications, LEGACY_OPPORTUNITIES } from './fixtures.legacy'
import { legacyTrackedApplicationsSchema } from './storageSchemas.legacy'

const trackedKey = 'careerku_tracked_v2'

function installTrackerStorage(initialValue: unknown) {
  const entries = new Map([[trackedKey, JSON.stringify(initialValue)]])
  const storage = {
    getItem: (key: string) => entries.get(key) ?? null,
    setItem: (key: string, value: string) => {
      entries.set(key, value)
    },
  }
  vi.stubGlobal('window', { localStorage: storage })
  return storage
}

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('legacy Tracker fixtures and storage', () => {
  it('preserves all nine legacy opportunities and the original Tracker seed', () => {
    expect(LEGACY_OPPORTUNITIES).toHaveLength(9)
    expect(NON_INTERNSHIP_MOCK_OPPORTUNITIES.map(({ id, category }) => [id, category])).toEqual([
      ['opp-gemastik-rpl', 'competition'],
      ['opp-compfest-pic', 'competition'],
      ['opp-bca-finhacks', 'competition'],
      ['opp-beasiswa-bi', 'scholarship'],
      ['opp-djarum-plus', 'scholarship'],
    ])
    expect(createInitialTrackedApplications().map(({ opportunityId }) => opportunityId)).toEqual([
      'opp-goto-fe',
      'opp-beasiswa-bi',
      'opp-gemastik-rpl',
    ])
  })

  it('round-trips valid Tracker v2 data and preserves extra checklist fields', () => {
    const fallback = createInitialTrackedApplications()
    const tracked = fallback.map((item) => ({
      ...item,
      notes: 'Saved note',
      documents: item.documents.map((doc) => ({ ...doc, custom: true })),
    }))
    const storage = installTrackerStorage(tracked)

    const loaded = loadJson(trackedKey, legacyTrackedApplicationsSchema, fallback)
    expect(loaded).toStrictEqual(tracked)

    saveJson(trackedKey, loaded)
    expect(JSON.parse(storage.getItem(trackedKey) ?? 'null')).toStrictEqual(tracked)
  })

  it('returns the fallback for an invalid Tracker checklist', () => {
    const fallback = createInitialTrackedApplications()
    const [tracked] = fallback
    const [document] = tracked.documents
    installTrackerStorage([{ ...tracked, documents: [{ ...document, completed: 'yes' }] }])

    expect(loadJson(trackedKey, legacyTrackedApplicationsSchema, fallback)).toBe(fallback)
  })
})
