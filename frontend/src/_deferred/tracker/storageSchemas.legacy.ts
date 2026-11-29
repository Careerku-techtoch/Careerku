import { z } from 'zod'
import type { TrackedApplication } from './types.legacy'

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
