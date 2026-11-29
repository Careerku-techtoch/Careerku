import { z } from 'zod'
import type { Dimension, RequirementCriterion, RequirementItem } from './types'

const requirementCriterionSchema = z.discriminatedUnion('kind', [
  z.object({ kind: z.literal('min_gpa'), value: z.number() }),
  z.object({ kind: z.literal('semester_range'), min: z.number(), max: z.number().optional() }),
  z.object({ kind: z.literal('major_in'), allowed: z.array(z.string()) }),
  z.object({ kind: z.literal('skill'), skill: z.string(), skillKind: z.enum(['technical', 'soft']) }),
  z.object({ kind: z.literal('free_text') }),
])

const requirementItemFields = {
  dimension: z.enum(['formal', 'competency', 'other']),
  label: z.string(),
  importance: z.enum(['required', 'preferred']),
  criterion: requirementCriterionSchema,
  sourceText: z.string().nullable(),
  needsVerification: z.boolean(),
}

// T-307 review edits must keep the criterion compatible with the selected dimension.
// The assessment engine uses the criterion kind to determine the result's dimension.
const dimensionByCriterion = {
  min_gpa: 'formal',
  semester_range: 'formal',
  major_in: 'formal',
  skill: 'competency',
  free_text: 'other',
} satisfies Record<RequirementCriterion['kind'], Dimension>

function hasMatchingDimension({
  dimension,
  criterion,
}: Pick<RequirementItem, 'dimension' | 'criterion'>): boolean {
  return dimension === dimensionByCriterion[criterion.kind]
}

const dimensionMismatch = {
  path: ['dimension'],
  message: 'Dimension must match the criterion kind.',
}

export const requirementItemSchema = z
  .object({ id: z.string(), ...requirementItemFields })
  .refine(hasMatchingDimension, dimensionMismatch)

const extractionRequirementSchema = z
  .strictObject(requirementItemFields)
  .refine(hasMatchingDimension, dimensionMismatch)

const extractedAtSchema = z.iso.datetime({ offset: true, local: true })

const opportunityDetailsSchema = z.object({
  title: z.string(),
  organization: z.string(),
  workMode: z.enum(['Remote', 'Hybrid', 'On-site', 'Online']).nullable(),
  location: z.string().nullable(),
  summary: z.string(),
  description: z.string(),
  deadline: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).nullable(),
  benefitLabel: z.string().nullable(),
})

const curatedGuidanceSchema = z.object({
  bySkill: z.record(z.string(), z.object({ why: z.string(), hint: z.string() })),
  portfolioIdeas: z.array(
    z.object({
      id: z.string(),
      title: z.string(),
      description: z.string(),
      estimatedDuration: z.string(),
      targetSkills: z.array(z.string()),
      deliverable: z.string(),
    }),
  ),
})

export const opportunitySchema = opportunityDetailsSchema.extend({
  id: z.string(),
  orgInitials: z.string(),
  orgAccent: z.string(),
  category: z.literal('internship'),
  typeLabel: z.string(),
  sourceUrl: z.string().nullable(),
  sourceName: z.string(),
  origin: z.enum(['sample', 'fixture', 'extracted']),
  extractedAt: extractedAtSchema.nullable(),
  sourceText: z.string().nullable(),
  requirementItems: z.array(requirementItemSchema),
  curatedGuidance: curatedGuidanceSchema.optional(),
})

export const evidenceItemSchema = z.object({
  id: z.string(),
  type: z.enum(['project', 'experience', 'certificate', 'coursework']),
  title: z.string(),
  description: z.string(),
  url: z.string().optional(),
  skills: z.array(z.string()),
  addedAt: z.string(),
})

export const studentProfileSchema = z.object({
  name: z.string(),
  email: z.string(),
  university: z.string(),
  major: z.string(),
  semester: z.number().nullable(),
  gpa: z.number().nullable(),
  claimedSkills: z.array(z.string()),
  interests: z.array(z.string()),
  evidence: z.array(evidenceItemSchema),
  isSample: z.boolean(),
})

export const actionPlanSchema = z.object({
  opportunityId: z.string(),
  startedAt: z.string(),
  baselineSnapshotId: z.string(),
})

export const assessmentSnapshotSchema = z.object({
  id: z.string(),
  opportunityId: z.string(),
  at: z.string(),
  label: z.enum(['baseline', 'reassessment']),
  entries: z.array(
    z.object({
      requirementId: z.string(),
      status: z.enum([
        'meets',
        'does_not_meet',
        'unable_to_assess',
        'supported',
        'partial',
        'evidence_needed',
        'not_stated',
      ]),
    }),
  ),
})

export const extractionPayloadSchema = z.object({
  success: z.literal(true),
  data: opportunityDetailsSchema.extend({
    requirementItems: z.array(extractionRequirementSchema),
  }),
  meta: z.object({
    model: z.string(),
    extractedAt: extractedAtSchema,
    inputKind: z.enum(['text', 'image']),
  }),
})
