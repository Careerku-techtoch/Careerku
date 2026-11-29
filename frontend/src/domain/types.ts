export type OpportunityCategory = 'internship'
export type OpportunityOrigin = 'sample' | 'fixture' | 'extracted'
export type WorkMode = 'Remote' | 'Hybrid' | 'On-site' | 'Online'
export type Dimension = 'formal' | 'competency' | 'other'
export type Importance = 'required' | 'preferred'
export type SkillKind = 'technical' | 'soft'

export type RequirementCriterion =
  | { kind: 'min_gpa'; value: number }
  | { kind: 'semester_range'; min: number; max?: number }
  | { kind: 'major_in'; allowed: string[] }
  | { kind: 'skill'; skill: string; skillKind: SkillKind }
  | { kind: 'free_text' }

export interface RequirementItem {
  id: string
  dimension: Dimension
  label: string
  importance: Importance
  criterion: RequirementCriterion
  sourceText: string | null
  needsVerification: boolean
}

export interface PortfolioProjectIdea {
  id: string
  title: string
  description: string
  estimatedDuration: string
  targetSkills: string[]
  deliverable: string
}

export interface CuratedGuidance {
  bySkill: Record<string, { why: string; hint: string }>
  portfolioIdeas: PortfolioProjectIdea[]
}

export interface Opportunity {
  id: string
  title: string
  organization: string
  orgInitials: string
  orgAccent: string
  category: OpportunityCategory
  typeLabel: string
  workMode: WorkMode | null
  location: string | null
  summary: string
  description: string
  deadline: string | null
  sourceUrl: string | null
  sourceName: string
  benefitLabel: string | null
  origin: OpportunityOrigin
  extractedAt: string | null
  sourceText: string | null
  requirementItems: RequirementItem[]
  curatedGuidance?: CuratedGuidance
}

export type EvidenceType = 'project' | 'experience' | 'certificate' | 'coursework'

export interface EvidenceItem {
  id: string
  type: EvidenceType
  title: string
  description: string
  url?: string
  skills: string[]
  addedAt: string
}

export interface StudentProfile {
  name: string
  email: string
  university: string
  major: string
  semester: number | null
  gpa: number | null
  claimedSkills: string[]
  interests: string[]
  evidence: EvidenceItem[]
  isSample: boolean
}

export type FormalStatus = 'meets' | 'does_not_meet' | 'unable_to_assess'
export type CompetencyStatus = 'supported' | 'partial' | 'evidence_needed' | 'not_stated'
export type RequirementStatus = FormalStatus | CompetencyStatus

export interface RequirementResult {
  requirementId: string
  dimension: Dimension
  status: RequirementStatus
  reason: string
  evidenceIds: string[]
  claimed?: boolean
}

export interface AssessmentSummary {
  formal: { meets: number; doesNotMeet: number; unableToAssess: number; total: number }
  competencyMatch: { stated: number; notStated: number; total: number }
  evidenceSufficiency: { withLink: number; withoutLink: number; none: number; totalStated: number }
}

export interface AssessmentResult {
  opportunityId: string
  computedAt: string
  results: RequirementResult[]
  summary: AssessmentSummary
}

export type TaskKind =
  | 'add_evidence'
  | 'upgrade_evidence'
  | 'state_or_learn'
  | 'complete_profile_field'

export interface ActionTask {
  id: string
  opportunityId: string
  requirementId: string
  kind: TaskKind
  title: string
  doneCriteria: string
  why?: string
  hint?: string
  state: 'open' | 'done'
  satisfiedByEvidenceId?: string
}

export interface SnapshotEntry {
  requirementId: string
  status: RequirementStatus
}

export interface AssessmentSnapshot {
  id: string
  opportunityId: string
  at: string
  label: 'baseline' | 'reassessment'
  entries: SnapshotEntry[]
}

export interface ActionPlan {
  opportunityId: string
  startedAt: string
  baselineSnapshotId: string
}

export interface RequirementChange {
  requirementId: string
  from: RequirementStatus
  to: RequirementStatus
  direction: 'improved' | 'regressed' | 'changed'
}
