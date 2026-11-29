import { afterEach, describe, expect, it, vi } from 'vitest'
import { z } from 'zod'
import { studentProfileSchema } from '@/domain/schemas'
import {
  legacyProfileSchema,
  legacyThemeSchema,
  legacyTrackedApplicationsSchema,
} from '@/hooks/legacyStorageSchemas'
import { createInitialTrackedApplications, DEFAULT_STUDENT_PROFILE } from './mockData'
import { SAMPLE_STUDENT_PROFILE } from './sampleData'
import { loadJson, removeAllCareerkuKeys, saveJson } from './storage'

function installStorage(initialEntries: Record<string, string> = {}) {
  const entries = new Map(Object.entries(initialEntries))
  const storage = {
    get length() {
      return entries.size
    },
    key: (index: number) => [...entries.keys()][index] ?? null,
    getItem: (key: string) => entries.get(key) ?? null,
    setItem: (key: string, value: string) => { entries.set(key, value) },
    removeItem: (key: string) => { entries.delete(key) },
  }

  vi.stubGlobal('window', { localStorage: storage })
  return storage
}

afterEach(() => {
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

const key = 'careerku_test'
const schema = z.object({ count: z.number() })
const fallback = { count: 0 }

describe('loadJson', () => {
  it('loads valid JSON through the supplied Zod schema', () => {
    installStorage({ [key]: '{"count":3,"extra":true}' })

    expect(loadJson(key, schema, fallback)).toEqual({ count: 3 })
  })

  it('returns a valid null value from a nullable schema', () => {
    installStorage({ [key]: 'null' })

    expect(loadJson(key, z.string().nullable(), 'default')).toBeNull()
  })

  it('returns the fallback for a missing key', () => {
    installStorage()

    expect(loadJson(key, schema, fallback)).toBe(fallback)
  })

  it.each([
    ['corrupt JSON', '{"count":'],
    ['a value with the wrong field type', '{"count":"3"}'],
    ['a value with the wrong structure', '[]'],
  ])('returns the fallback for %s', (_description, stored) => {
    const storage = installStorage({ [key]: stored })

    expect(loadJson(key, schema, fallback)).toBe(fallback)
    expect(storage.getItem(key)).toBe(stored)
  })

  it('returns the fallback when getItem throws', () => {
    const storage = installStorage()
    vi.spyOn(storage, 'getItem').mockImplementation(() => {
      throw new DOMException('Read denied', 'SecurityError')
    })

    expect(loadJson(key, schema, fallback)).toBe(fallback)
  })
})

describe('saveJson', () => {
  it('serializes and saves data using the supplied key', () => {
    const storage = installStorage()
    const value = { count: 3 }

    saveJson(key, value)

    expect(storage.getItem(key)).toBe('{"count":3}')
    expect(loadJson(key, schema, fallback)).toEqual(value)
  })

  it('preserves the previous value when the quota is exceeded', () => {
    const storage = installStorage({ [key]: '{"count":1}' })
    const setItem = vi.spyOn(storage, 'setItem').mockImplementation(() => {
      throw new DOMException('Storage quota exceeded', 'QuotaExceededError')
    })

    expect(() => saveJson(key, { count: 3 })).not.toThrow()
    expect(setItem).toHaveBeenCalledWith(key, '{"count":3}')
    expect(storage.getItem(key)).toBe('{"count":1}')
  })

  it('skips writes for values that cannot be represented as JSON', () => {
    const storage = installStorage({ [key]: '{"count":1}' })
    const setItem = vi.spyOn(storage, 'setItem')

    expect(() => saveJson(key, undefined)).not.toThrow()
    expect(() => saveJson(key, 1n)).not.toThrow()
    expect(setItem).not.toHaveBeenCalled()
    expect(storage.getItem(key)).toBe('{"count":1}')
  })
})

describe('removeAllCareerkuKeys', () => {
  it('removes all prefixed keys while keeping other applications’ keys', () => {
    const storage = installStorage({
      careerku_profile_v2: '{}',
      careerku_theme_v1: '"dark"',
      other_app: '"keep"',
      careerku_profile_v3: '{}',
      careerku_: '"remove"',
      careerku: '"keep"',
      other_careerku_profile: '"keep"',
      Careerku_profile: '"keep"',
    })

    removeAllCareerkuKeys()

    expect(storage.length).toBe(4)
    for (const key of ['careerku_profile_v2', 'careerku_theme_v1', 'careerku_profile_v3', 'careerku_']) {
      expect(storage.getItem(key)).toBeNull()
    }
    for (const key of ['other_app', 'careerku', 'other_careerku_profile', 'Careerku_profile']) {
      expect(storage.getItem(key)).toBe('"keep"')
    }
  })

  it('tries the remaining prefixed keys when one removal fails', () => {
    const storage = installStorage({ careerku_first: '1', careerku_second: '2', other_app: '3' })
    const removeItem = storage.removeItem
    const remove = vi.spyOn(storage, 'removeItem').mockImplementation((key) => {
      if (key === 'careerku_first') throw new DOMException('Removal denied', 'SecurityError')
      removeItem(key)
    })

    expect(() => removeAllCareerkuKeys()).not.toThrow()
    expect(remove.mock.calls).toEqual([['careerku_first'], ['careerku_second']])
    expect(storage.getItem('careerku_first')).toBe('1')
    expect(storage.getItem('careerku_second')).toBeNull()
    expect(storage.getItem('other_app')).toBe('3')
  })

  it('handles an error while enumerating storage keys', () => {
    const storage = installStorage({ careerku_profile_v2: '{}', other_app: '"keep"' })
    vi.spyOn(storage, 'key').mockImplementation(() => {
      throw new DOMException('Enumeration denied', 'SecurityError')
    })

    expect(() => removeAllCareerkuKeys()).not.toThrow()
    expect(storage.getItem('other_app')).toBe('"keep"')
  })
})

describe('inaccessible storage', () => {
  it.each([
    { description: 'window is unavailable', browser: undefined },
    { description: 'storage is unavailable', browser: {} },
    {
      description: 'the browser denies storage access',
      browser: {
        get localStorage() {
          throw new DOMException('Storage access denied', 'SecurityError')
        },
      },
    },
  ])('handles all operations when $description', ({ browser }) => {
    vi.stubGlobal('window', browser)

    expect(loadJson(key, schema, fallback)).toBe(fallback)
    expect(() => saveJson(key, { count: 3 })).not.toThrow()
    expect(() => removeAllCareerkuKeys()).not.toThrow()
  })
})

describe('Careerku persistence compatibility', () => {
  const profileKey = 'careerku_profile_v2'
  const trackedKey = 'careerku_tracked_v2'
  const themeKey = 'careerku_theme_v1'

  it('loads legacy profile, tracker, and theme data and preserves extra stored fields', () => {
    const profile = {
      ...DEFAULT_STUDENT_PROFILE,
      name: 'Saved Student',
      experiences: DEFAULT_STUDENT_PROFILE.experiences.map((item) => ({ ...item, custom: true })),
      extraPreference: 'keep',
    }
    const trackedFallback = createInitialTrackedApplications()
    const tracked = trackedFallback.map((item) => ({
      ...item,
      notes: 'Saved note',
      documents: item.documents.map((doc) => ({ ...doc, custom: true })),
    }))
    const storage = installStorage({
      [profileKey]: JSON.stringify(profile),
      [trackedKey]: JSON.stringify(tracked),
      [themeKey]: '"dark"',
    })

    const loadedProfile = loadJson(profileKey, legacyProfileSchema, DEFAULT_STUDENT_PROFILE)
    const loadedTracked = loadJson(trackedKey, legacyTrackedApplicationsSchema, trackedFallback)
    expect(loadedProfile).toStrictEqual(profile)
    expect(loadedTracked).toStrictEqual(tracked)
    expect(loadJson(themeKey, legacyThemeSchema, 'light')).toBe('dark')

    saveJson(profileKey, loadedProfile)
    saveJson(trackedKey, loadedTracked)
    expect(JSON.parse(storage.getItem(profileKey) ?? 'null')).toStrictEqual(profile)
    expect(JSON.parse(storage.getItem(trackedKey) ?? 'null')).toStrictEqual(tracked)
    expect(storage.length).toBe(3)
  })

  it('rejects invalid legacy profile, tracker checklist, and theme data', () => {
    const trackedFallback = createInitialTrackedApplications()
    const [tracked] = trackedFallback
    const [document] = tracked.documents
    installStorage({
      [profileKey]: JSON.stringify({ ...DEFAULT_STUDENT_PROFILE, skills: [1] }),
      [trackedKey]: JSON.stringify([{ ...tracked, documents: [{ ...document, completed: 'yes' }] }]),
      [themeKey]: '"system"',
    })

    expect(loadJson(profileKey, legacyProfileSchema, DEFAULT_STUDENT_PROFILE)).toBe(DEFAULT_STUDENT_PROFILE)
    expect(loadJson(trackedKey, legacyTrackedApplicationsSchema, trackedFallback)).toBe(trackedFallback)
    expect(loadJson(themeKey, legacyThemeSchema, 'light')).toBe('light')
  })

  it('uses the caller’s schema for future profile data without changing legacy keys', () => {
    const profileV3Key = 'careerku_profile_v3'
    const profileV3 = { ...SAMPLE_STUDENT_PROFILE, name: 'Saved Sample Student' }
    const storage = installStorage({ [profileKey]: JSON.stringify(DEFAULT_STUDENT_PROFILE) })

    saveJson(profileV3Key, profileV3)

    expect(loadJson(profileV3Key, studentProfileSchema, SAMPLE_STUDENT_PROFILE)).toEqual(profileV3)
    expect(storage.getItem(profileKey)).toBe(JSON.stringify(DEFAULT_STUDENT_PROFILE))
  })
})
