import { opportunitySchema } from '@/domain/schemas'
import type {
  Dimension,
  Opportunity,
  RequirementCriterion,
  RequirementItem,
  WorkMode,
} from '@/domain/types'
import type { ExtractionResult } from '@/services/extraction'

export type ExtractPanelStep = 'input' | 'review' | 'save'

export interface ExtractionReviewDraft {
  origin: 'fixture' | 'extracted'
  title: string
  organization: string
  location: string
  workMode: WorkMode | ''
  deadline: string
  summary: string
  description: string
  benefitLabel: string
  sourceUrl: string
  sourceText: string | null
  extractedAt: string
  requirementItems: RequirementItem[]
}

const opportunityDraftSchema = opportunitySchema.omit({ id: true })
const deadlinePattern = /^\d{4}-\d{2}-\d{2}$/

export function deriveOrgInitials(organization: string): string {
  const words = organization
    .replace(/\(sample\)/gi, '')
    .trim()
    .split(/\s+/)
    .filter(Boolean)

  if (words.length >= 2) {
    return `${words[0][0]}${words[1][0]}`.toUpperCase()
  }
  if (words.length === 1) {
    return words[0].slice(0, 2).toUpperCase()
  }
  return 'OP'
}

function getHttpUrlOrNull(raw: string): { valid: boolean; value: string | null } {
  const trimmed = raw.trim()
  if (!trimmed) return { valid: true, value: null }

  try {
    const parsed = new URL(trimmed)
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return { valid: true, value: parsed.toString() }
    }
    return { valid: false, value: null }
  } catch {
    return { valid: false, value: null }
  }
}

export function createReviewDraft(result: ExtractionResult): ExtractionReviewDraft {
  return {
    origin: result.origin,
    title: result.title,
    organization: result.organization,
    location: result.location ?? '',
    workMode: result.workMode ?? '',
    deadline: result.deadline ?? '',
    summary: result.summary,
    description: result.description,
    benefitLabel: result.benefitLabel ?? '',
    sourceUrl: result.sourceUrl ?? '',
    sourceText: result.sourceText,
    extractedAt: result.extractedAt,
    requirementItems: result.requirementItems,
  }
}

function defaultCriterionForDimension(
  item: RequirementItem,
  nextDimension: Dimension,
): RequirementCriterion {
  if (nextDimension === 'competency') {
    if (item.criterion.kind === 'skill') return item.criterion
    return {
      kind: 'skill',
      skill: item.label.trim() || 'Skill requirement',
      skillKind: 'technical',
    }
  }

  if (nextDimension === 'formal') {
    if (
      item.criterion.kind === 'min_gpa' ||
      item.criterion.kind === 'semester_range' ||
      item.criterion.kind === 'major_in'
    ) {
      return item.criterion
    }
    return { kind: 'min_gpa', value: 3.0 }
  }

  return { kind: 'free_text' }
}

/**
 * Updates a requirement row's dimension while keeping its `criterion.kind` strictly aligned
 * with `requirementItemSchema` and the pure assessment engine.
 */
export function updateRequirementDimension(
  item: RequirementItem,
  nextDimension: Dimension,
): RequirementItem {
  if (item.dimension === nextDimension) return item

  return {
    ...item,
    dimension: nextDimension,
    criterion: defaultCriterionForDimension(item, nextDimension),
  }
}

export function buildOpportunityDraft(
  draft: ExtractionReviewDraft,
  reviewedConfirmed: boolean,
): { ok: true; draft: Omit<Opportunity, 'id'> } | { ok: false; error: string } {
  if (!reviewedConfirmed) {
    return { ok: false, error: 'Confirm that you reviewed these requirements before saving.' }
  }

  const title = draft.title.trim()
  if (!title) {
    return { ok: false, error: 'Enter an internship title before saving.' }
  }

  const organization = draft.organization.trim()
  if (!organization) {
    return { ok: false, error: 'Enter an organization name before saving.' }
  }

  const deadlineRaw = draft.deadline.trim()
  if (deadlineRaw && !deadlinePattern.test(deadlineRaw)) {
    return { ok: false, error: 'Deadline must follow YYYY-MM-DD format or be left blank.' }
  }

  const urlCheck = getHttpUrlOrNull(draft.sourceUrl)
  if (!urlCheck.valid) {
    return { ok: false, error: 'Source URL must be a valid HTTP or HTTPS link or be left blank.' }
  }

  const workMode: WorkMode | null = draft.workMode || null
  const location = draft.location.trim() || null
  const summary = draft.summary.trim() || `${title} at ${organization}.`
  const description = draft.description.trim() || summary
  const benefitLabel = draft.benefitLabel.trim() || null
  const typeLabel = workMode ? `Internship • ${workMode}` : 'Internship'

  let sourceName = 'Submitted posting'
  if (draft.origin === 'fixture') {
    sourceName = 'Extraction fixture'
  } else if (urlCheck.value) {
    sourceName = new URL(urlCheck.value).hostname
  }

  const candidate: Omit<Opportunity, 'id'> = {
    title,
    organization,
    orgInitials: deriveOrgInitials(organization),
    orgAccent: '#3c6978',
    category: 'internship',
    typeLabel,
    workMode,
    location,
    summary,
    description,
    deadline: deadlineRaw || null,
    sourceUrl: urlCheck.value,
    sourceName,
    benefitLabel,
    origin: draft.origin,
    extractedAt: draft.extractedAt,
    sourceText: draft.sourceText,
    requirementItems: draft.requirementItems.map((item) => ({
      ...item,
      label: item.label.trim() || 'Untitled requirement',
    })),
  }

  const parsed = opportunityDraftSchema.safeParse(candidate)
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0]?.message ?? 'Review fields contain invalid data.'
    return { ok: false, error: `Unable to save opportunity: ${firstIssue}` }
  }

  return { ok: true, draft: parsed.data }
}
