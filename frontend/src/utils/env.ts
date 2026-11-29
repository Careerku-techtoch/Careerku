import { z } from 'zod'

const envSchema = z.object({
  VITE_API_BASE_URL: z.string().url().default('http://localhost:5000/api'),
  VITE_APP_NAME: z.string().min(1).default('Careerku'),
  VITE_EXTRACTION_MODE: z.enum(['live', 'fixture']).default('fixture'),
})

export type FrontendEnv = z.infer<typeof envSchema>

const FALLBACK_ENV: FrontendEnv = {
  VITE_API_BASE_URL: 'http://localhost:5000/api',
  VITE_APP_NAME: 'Careerku',
  VITE_EXTRACTION_MODE: 'fixture',
}

/**
 * Validates optional frontend environment variables without crashing the app
 * when a backend API is not configured.
 */
export function parseEnv(raw: Record<string, unknown>): FrontendEnv {
  const normalized = {
    VITE_API_BASE_URL:
      typeof raw.VITE_API_BASE_URL === 'string' && raw.VITE_API_BASE_URL.trim()
        ? raw.VITE_API_BASE_URL.trim()
        : undefined,
    VITE_APP_NAME:
      typeof raw.VITE_APP_NAME === 'string' && raw.VITE_APP_NAME.trim()
        ? raw.VITE_APP_NAME.trim()
        : undefined,
    VITE_EXTRACTION_MODE:
      typeof raw.VITE_EXTRACTION_MODE === 'string' && raw.VITE_EXTRACTION_MODE.trim()
        ? raw.VITE_EXTRACTION_MODE.trim()
        : undefined,
  }

  const parsed = envSchema.safeParse(normalized)
  if (!parsed.success) {
    console.warn(
      'Invalid frontend environment format; falling back to defaults:',
      parsed.error.flatten().fieldErrors,
    )
    return FALLBACK_ENV
  }

  return parsed.data
}

export const env = parseEnv(import.meta.env)
