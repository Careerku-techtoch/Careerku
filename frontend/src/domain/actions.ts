import { normalizeSkill, skillsMatch } from './skills'
import type {
  ActionTask,
  AssessmentResult,
  EvidenceItem,
  Opportunity,
  RequirementItem,
  RequirementResult,
  RequirementStatus,
  SnapshotEntry,
  StudentProfile,
  TaskKind,
} from './types'

function isValidHttpUrl(raw?: string): boolean {
  if (!raw) return false
  const trimmed = raw.trim()
  if (!trimmed) return false
  try {
    const parsed = new URL(trimmed)
    return parsed.protocol === 'http:' || parsed.protocol === 'https:'
  } catch {
    return false
  }
}

function hasPublicLink(evidence: EvidenceItem): boolean {
  return evidence.type !== 'coursework' && isValidHttpUrl(evidence.url)
}

function isTaskableCompetencyGap(status: RequirementStatus): boolean {
  return status === 'evidence_needed' || status === 'partial' || status === 'not_stated'
}

function isTaskableFormalGap(status: RequirementStatus): boolean {
  return status === 'unable_to_assess'
}

function buildCompetencyCopy(
  status: RequirementStatus,
  skill: string,
): { kind: Extract<TaskKind, 'add_evidence' | 'upgrade_evidence' | 'state_or_learn'>; title: string; doneCriteria: string } {
  if (status === 'evidence_needed') {
    return {
      kind: 'add_evidence',
      title: `Add evidence for ${skill}`,
      doneCriteria: `Add a project, experience, or certificate that lists ${skill} and includes a public link.`,
    }
  }

  if (status === 'partial') {
    return {
      kind: 'upgrade_evidence',
      title: `Add a public link for ${skill} evidence`,
      doneCriteria: `Add a valid public http(s) link to non-coursework evidence that lists ${skill}.`,
    }
  }

  return {
    kind: 'state_or_learn',
    title: `Show or build ${skill}`,
    doneCriteria: `If you already have this skill, add it with evidence. If not, build a small project that uses ${skill} and add it with a public link.`,
  }
}

function buildFormalProfileCopy(item: RequirementItem): {
  title: string
  doneCriteria: string
} {
  switch (item.criterion.kind) {
    case 'min_gpa':
      return {
        title: 'Complete profile: GPA',
        doneCriteria: 'Enter your current GPA in Profile so eligibility can be assessed.',
      }
    case 'semester_range':
      return {
        title: 'Complete profile: Semester',
        doneCriteria: 'Enter your active semester in Profile so eligibility can be assessed.',
      }
    case 'major_in':
      return {
        title: 'Complete profile: Major',
        doneCriteria: 'Enter your study program / major in Profile so eligibility can be assessed.',
      }
    default:
      return {
        title: 'Complete profile information',
        doneCriteria: 'Complete your profile fields so this requirement can be assessed.',
      }
  }
}

function findSatisfyingEvidenceId(profile: StudentProfile, requiredSkill: string): string | undefined {
  return profile.evidence.find(
    (ev) => hasPublicLink(ev) && ev.skills.some((skill) => skillsMatch(skill, requiredSkill)),
  )?.id
}

/**
 * Derives actionable preparation tasks and blocking formal criteria from an assessment result.
 * Task completion state is strictly computed by the engine (never manual checkboxes).
 */
export function deriveActionTasks(input: {
  opportunity: Opportunity
  current: AssessmentResult
  profile: StudentProfile
  baseline?: SnapshotEntry[]
}): { tasks: ActionTask[]; blockers: RequirementResult[] } {
  const { opportunity, current, profile, baseline } = input

  const blockers = current.results.filter(
    (result) => result.dimension === 'formal' && result.status === 'does_not_meet',
  )

  const currentById = new Map(current.results.map((result) => [result.requirementId, result]))
  const baselineById = baseline
    ? new Map(baseline.map((entry) => [entry.requirementId, entry.status]))
    : null

  const tasks: ActionTask[] = []

  for (const item of opportunity.requirementItems) {
    const currentResult = currentById.get(item.id)
    if (!currentResult) continue

    if (item.criterion.kind === 'free_text') continue

    const baselineStatus = baselineById?.get(item.id)

    if (item.criterion.kind === 'skill') {
      const inGapSet = baselineById
        ? baselineStatus !== undefined && isTaskableCompetencyGap(baselineStatus)
        : isTaskableCompetencyGap(currentResult.status)

      if (!inGapSet) continue

      const copyStatus = isTaskableCompetencyGap(currentResult.status)
        ? currentResult.status
        : (baselineStatus ?? currentResult.status)

      const { kind, title, doneCriteria } = buildCompetencyCopy(copyStatus, item.criterion.skill)
      const guidance = opportunity.curatedGuidance?.bySkill[normalizeSkill(item.criterion.skill)]
      const isDone = currentResult.status === 'supported'
      const satisfiedByEvidenceId = isDone
        ? findSatisfyingEvidenceId(profile, item.criterion.skill)
        : undefined

      tasks.push({
        id: `${opportunity.id}:${item.id}`,
        opportunityId: opportunity.id,
        requirementId: item.id,
        kind,
        title,
        doneCriteria,
        ...(guidance?.why ? { why: guidance.why } : {}),
        ...(guidance?.hint ? { hint: guidance.hint } : {}),
        state: isDone ? 'done' : 'open',
        ...(satisfiedByEvidenceId ? { satisfiedByEvidenceId } : {}),
      })
      continue
    }

    const inFormalGapSet = baselineById
      ? baselineStatus !== undefined && isTaskableFormalGap(baselineStatus)
      : isTaskableFormalGap(currentResult.status)

    if (!inFormalGapSet) continue

    const { title, doneCriteria } = buildFormalProfileCopy(item)
    const isDone = currentResult.status !== 'unable_to_assess'

    tasks.push({
      id: `${opportunity.id}:${item.id}`,
      opportunityId: opportunity.id,
      requirementId: item.id,
      kind: 'complete_profile_field',
      title,
      doneCriteria,
      state: isDone ? 'done' : 'open',
    })
  }

  return { tasks, blockers }
}
