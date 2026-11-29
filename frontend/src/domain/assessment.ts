import { hasMajorWildcard, majorMatches, normalizeMajor } from './majors'
import { skillsMatch } from './skills'
import type {
  AssessmentResult,
  AssessmentSummary,
  CompetencyStatus,
  EvidenceItem,
  FormalStatus,
  Opportunity,
  RequirementItem,
  RequirementResult,
  StudentProfile,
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

function assessFormalCriterion(
  item: RequirementItem,
  profile: StudentProfile,
): RequirementResult {
  const { criterion } = item

  switch (criterion.kind) {
    case 'min_gpa': {
      if (profile.gpa === null) {
        return {
          requirementId: item.id,
          dimension: 'formal',
          status: 'unable_to_assess',
          reason: 'GPA is not set in your profile, so this requirement cannot be assessed.',
          evidenceIds: [],
        }
      }

      const met = profile.gpa >= criterion.value
      const status: FormalStatus = met ? 'meets' : 'does_not_meet'
      const reason = met
        ? `GPA ${profile.gpa.toFixed(2)} meets the minimum ${criterion.value.toFixed(2)}.`
        : `GPA ${profile.gpa.toFixed(2)} is below the minimum ${criterion.value.toFixed(2)}.`

      return {
        requirementId: item.id,
        dimension: 'formal',
        status,
        reason,
        evidenceIds: [],
      }
    }

    case 'semester_range': {
      if (profile.semester === null) {
        return {
          requirementId: item.id,
          dimension: 'formal',
          status: 'unable_to_assess',
          reason:
            'Active semester is not set in your profile, so this requirement cannot be assessed.',
          evidenceIds: [],
        }
      }

      const minMet = profile.semester >= criterion.min
      const maxMet = criterion.max === undefined || profile.semester <= criterion.max
      const met = minMet && maxMet
      const status: FormalStatus = met ? 'meets' : 'does_not_meet'

      let reason: string
      if (criterion.max !== undefined) {
        reason = met
          ? `Semester ${profile.semester} meets the required range ${criterion.min}–${criterion.max}.`
          : `Semester ${profile.semester} is outside the required range ${criterion.min}–${criterion.max}.`
      } else {
        reason = met
          ? `Semester ${profile.semester} meets the minimum of ${criterion.min}.`
          : `Semester ${profile.semester} is below the minimum of ${criterion.min}.`
      }

      return {
        requirementId: item.id,
        dimension: 'formal',
        status,
        reason,
        evidenceIds: [],
      }
    }

    case 'major_in': {
      if (hasMajorWildcard(criterion.allowed)) {
        return {
          requirementId: item.id,
          dimension: 'formal',
          status: 'meets',
          reason: `Open to all majors (${criterion.allowed.join(', ')}).`,
          evidenceIds: [],
        }
      }

      if (normalizeMajor(profile.major) === '') {
        return {
          requirementId: item.id,
          dimension: 'formal',
          status: 'unable_to_assess',
          reason: 'Major is not set in your profile, so this requirement cannot be assessed.',
          evidenceIds: [],
        }
      }

      const met = majorMatches(profile.major, criterion.allowed)
      const status: FormalStatus = met ? 'meets' : 'does_not_meet'
      const acceptedList = criterion.allowed.join(', ')
      const reason = met
        ? `Major "${profile.major}" is accepted (matches ${acceptedList}).`
        : `Major "${profile.major}" is not in the accepted list: ${acceptedList}.`

      return {
        requirementId: item.id,
        dimension: 'formal',
        status,
        reason,
        evidenceIds: [],
      }
    }

    default:
      return {
        requirementId: item.id,
        dimension: 'other',
        status: 'unable_to_assess',
        reason: 'Free-text requirement. Careerku cannot check it automatically; review it yourself.',
        evidenceIds: [],
      }
  }
}

function assessSkillCriterion(
  item: RequirementItem,
  requiredSkill: string,
  profile: StudentProfile,
): RequirementResult {
  const claimed = profile.claimedSkills.some((skill) => skillsMatch(skill, requiredSkill))
  const matchingEvidence = profile.evidence.filter((ev) =>
    ev.skills.some((skill) => skillsMatch(skill, requiredSkill)),
  )
  const linkedEvidence = matchingEvidence.filter(hasPublicLink)
  const unlinkedEvidence = matchingEvidence.filter((ev) => !hasPublicLink(ev))
  const stated = claimed || matchingEvidence.length > 0

  let status: CompetencyStatus
  let reason: string
  let evidenceIds: string[] = []

  if (!stated) {
    status = 'not_stated'
    reason = `Not stated yet: no claimed skill or evidence mentions ${requiredSkill}.`
  } else if (matchingEvidence.length === 0) {
    status = 'evidence_needed'
    reason = `Evidence needed: you claim ${requiredSkill}, but no evidence item lists it.`
  } else if (linkedEvidence.length > 0) {
    status = 'supported'
    evidenceIds = [...linkedEvidence, ...unlinkedEvidence].map((ev) => ev.id)
    reason = `Supported: "${linkedEvidence[0].title}" has a public link and lists ${requiredSkill}.`
  } else {
    status = 'partial'
    evidenceIds = matchingEvidence.map((ev) => ev.id)
    reason = `Partially supported: evidence lists ${requiredSkill} but has no public link (or is coursework only).`
  }

  return {
    requirementId: item.id,
    dimension: 'competency',
    status,
    reason,
    evidenceIds,
    claimed,
  }
}

function buildSummary(results: readonly RequirementResult[]): AssessmentSummary {
  const formalResults = results.filter((r) => r.dimension === 'formal')
  const competencyResults = results.filter((r) => r.dimension === 'competency')

  const formal = {
    meets: formalResults.filter((r) => r.status === 'meets').length,
    doesNotMeet: formalResults.filter((r) => r.status === 'does_not_meet').length,
    unableToAssess: formalResults.filter((r) => r.status === 'unable_to_assess').length,
    total: formalResults.length,
  }

  const withLink = competencyResults.filter((r) => r.status === 'supported').length
  const withoutLink = competencyResults.filter((r) => r.status === 'partial').length
  const none = competencyResults.filter((r) => r.status === 'evidence_needed').length
  const notStated = competencyResults.filter((r) => r.status === 'not_stated').length
  const stated = withLink + withoutLink + none

  return {
    formal,
    competencyMatch: {
      stated,
      notStated,
      total: competencyResults.length,
    },
    evidenceSufficiency: {
      withLink,
      withoutLink,
      none,
      totalStated: stated,
    },
  }
}

/**
 * Deterministically evaluates a student profile against a single opportunity's requirements
 * across three separate dimensions: Formal Eligibility, Competency Match, and Evidence Sufficiency.
 */
export function assessOpportunity(input: {
  opportunity: Opportunity
  profile: StudentProfile
  now: Date
}): AssessmentResult {
  const { opportunity, profile, now } = input

  const results: RequirementResult[] = opportunity.requirementItems.map((item) => {
    if (item.criterion.kind === 'skill') {
      return assessSkillCriterion(item, item.criterion.skill, profile)
    }

    if (item.criterion.kind === 'free_text') {
      return {
        requirementId: item.id,
        dimension: 'other',
        status: 'unable_to_assess',
        reason: 'Free-text requirement. Careerku cannot check it automatically; review it yourself.',
        evidenceIds: [],
      }
    }

    return assessFormalCriterion(item, profile)
  })

  return {
    opportunityId: opportunity.id,
    computedAt: now.toISOString(),
    results,
    summary: buildSummary(results),
  }
}
