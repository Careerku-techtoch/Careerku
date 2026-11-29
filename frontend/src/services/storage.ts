import type { z } from 'zod'

export function loadJson<T>(key: string, schema: z.ZodType<T>, fallback: NoInfer<T>): T {
  try {
    const raw = window.localStorage.getItem(key)
    if (raw === null) return fallback

    const value: unknown = JSON.parse(raw)
    const result = schema.safeParse(value)
    return result.success ? result.data : fallback
  } catch {
    return fallback
  }
}

export function saveJson(key: string, value: unknown): void {
  try {
    const serialized = JSON.stringify(value)
    if (serialized !== undefined) window.localStorage.setItem(key, serialized)
  } catch {
    // The application can keep running with in-memory state when a write fails.
  }
}

export function removeAllCareerkuKeys(): void {
  try {
    const storage = window.localStorage
    const keys: string[] = []
    const length = storage.length

    // Collect keys first because removal changes the indexed key list.
    for (let index = 0; index < length; index += 1) {
      const key = storage.key(index)
      if (key?.startsWith('careerku_')) keys.push(key)
    }

    for (const key of keys) {
      try {
        storage.removeItem(key)
      } catch {
        // Try the remaining Careerku keys if one removal fails.
      }
    }
  } catch {
    // Storage may be unavailable or inaccessible.
  }
}
