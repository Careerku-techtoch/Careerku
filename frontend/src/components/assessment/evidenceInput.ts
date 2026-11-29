import { z } from 'zod'
import { evidenceItemSchema } from '@/domain/schemas'
import { skillsMatch } from '@/domain/skills'
import type { EvidenceItem, EvidenceType } from '@/domain/types'

export type EvidenceDraft = Omit<EvidenceItem, 'id' | 'addedAt'>

export const evidenceTypes = evidenceItemSchema.shape.type.options

export const evidenceTypeLabels: Record<EvidenceType, string> = {
  project: 'Project',
  experience: 'Experience',
  certificate: 'Certificate',
  coursework: 'Coursework',
}

export function getHttpEvidenceUrl(raw?: string): string | undefined {
  if (!raw?.trim()) return undefined

  try {
    const url = new URL(raw.trim())
    if (url.protocol === 'http:' || url.protocol === 'https:') return url.href
  } catch {
    return undefined
  }
}

export const evidenceDraftSchema = evidenceItemSchema.omit({ id: true, addedAt: true }).extend({
  title: z.string().trim().min(1, 'Enter a title.'),
  description: z.string().trim().min(1, 'Enter a description.'),
  url: z.string().trim()
    .refine((value) => value === '' || getHttpEvidenceUrl(value) !== undefined, 'Enter a valid HTTP or HTTPS URL.')
    .transform((value) => value || undefined)
    .optional(),
})

export function addEvidenceSkill(skills: string[], input: string): string[] {
  const skill = input.trim()
  if (!skill || skills.some((existing) => skillsMatch(existing, skill))) return skills

  return [...skills, skill]
}
