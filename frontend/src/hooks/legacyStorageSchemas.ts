import { z } from 'zod'
import type { StudentProfile, TrackedApplication } from '@/types'
import type { ThemeMode } from './careerkuContext'

// Keep additional stored fields while validating the fields the legacy store uses.
export const legacyProfileSchema: z.ZodType<StudentProfile> = z.looseObject({
  name: z.string(),
  email: z.string(),
  university: z.string(),
  major: z.string(),
  semester: z.number(),
  gpa: z.number(),
  skills: z.array(z.string()),
  interests: z.array(z.string()),
  preferredCategories: z.array(z.enum(['internship', 'competition', 'scholarship'])),
  experiences: z.array(
    z.looseObject({
      id: z.string(),
      role: z.string(),
      organization: z.string(),
      period: z.string(),
      summary: z.string(),
    }),
  ),
})

const legacyTrackedApplicationSchema = z.looseObject({
  opportunityId: z.string(),
  status: z.enum(['saved', 'preparing', 'applied', 'interview']),
  savedAt: z.string(),
  updatedAt: z.string(),
  documents: z.array(
    z.looseObject({
      id: z.string(),
      label: z.string(),
      category: z.enum(['cv', 'motivation_letter', 'academic', 'portfolio', 'other']),
      required: z.boolean(),
      tip: z.string(),
      completed: z.boolean(),
    }),
  ),
  notes: z.string(),
  cvDraftNote: z.string(),
  motivationLetterDraft: z.string(),
})

export const legacyTrackedApplicationsSchema: z.ZodType<TrackedApplication[]> = z.array(
  legacyTrackedApplicationSchema,
)
export const legacyThemeSchema = z.enum(['light', 'dark']) satisfies z.ZodType<ThemeMode>
