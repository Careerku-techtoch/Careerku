import { skillsMatch } from '@/domain/skills'
import type { AssessmentResult, Opportunity } from '@/domain/types'

export const formalEligibilityOptions = [
  { value: 'all', label: 'All' },
  { value: 'meets-all', label: 'Meets all' },
  { value: 'has-unmet', label: 'Has unmet' },
  { value: 'unable-to-assess', label: 'Unable to assess' },
] as const

export const opportunitySortOptions = [
  { value: 'deadline', label: 'Deadline' },
  { value: 'most-supported', label: 'Most supported' },
] as const

type FormalEligibilityFilter = (typeof formalEligibilityOptions)[number]['value']
type OpportunitySort = (typeof opportunitySortOptions)[number]['value']

export interface DiscoverFilters {
  query: string
  formalEligibility: FormalEligibilityFilter
  sortBy: OpportunitySort
}

interface CatalogEntry {
  opportunity: Opportunity
  assessment: AssessmentResult | undefined
  supportedCount: number | undefined
}

export function getDiscoverCatalog(
  opportunities: readonly Opportunity[],
  assessments: Readonly<Record<string, AssessmentResult | undefined>>,
) {
  const entries: CatalogEntry[] = opportunities.map((opportunity) => {
    const result = assessments[opportunity.id]
    const assessment = result?.opportunityId === opportunity.id ? result : undefined

    return {
      opportunity,
      assessment,
      supportedCount: assessment?.results.filter(({ status }) => status === 'supported').length,
    }
  })

  return {
    entries,
    total: entries.length,
    needsReview: entries.filter(({ assessment }) =>
      assessment?.results.some(({ status }) => status === 'unable_to_assess'),
    ).length,
    extracted: opportunities.filter(({ origin }) => origin === 'extracted').length,
  }
}

function matchesFormalEligibility(assessment: AssessmentResult | undefined, filter: FormalEligibilityFilter) {
  if (filter === 'all') return true
  if (!assessment) return false

  const { total, meets, doesNotMeet, unableToAssess } = assessment.summary.formal
  switch (filter) {
    case 'meets-all': return total > 0 && meets === total
    case 'has-unmet': return doesNotMeet > 0
    case 'unable-to-assess': return unableToAssess > 0
  }
}

function matchesSearch(opportunity: Opportunity, query: string) {
  if (!query) return true

  const { title, organization, summary, requirementItems } = opportunity
  return [title, organization, summary].some((value) => value.toLowerCase().includes(query)) ||
    requirementItems.some(({ criterion }) => criterion.kind === 'skill' && skillsMatch(criterion.skill, query))
}

function compareDeadlines(a: Opportunity['deadline'], b: Opportunity['deadline']) {
  if (a === b) return 0
  if (a === null) return 1
  if (b === null) return -1
  return a.localeCompare(b)
}

export function filterDiscoverCatalog(entries: readonly CatalogEntry[], filters: DiscoverFilters) {
  const query = filters.query.trim().toLowerCase()
  return entries
    .filter(({ opportunity, assessment }) =>
      matchesFormalEligibility(assessment, filters.formalEligibility) && matchesSearch(opportunity, query),
    )
    .sort((a, b) => {
      const deadlineOrder = compareDeadlines(a.opportunity.deadline, b.opportunity.deadline)
      if (filters.sortBy === 'deadline') return deadlineOrder

      return (b.supportedCount ?? -1) - (a.supportedCount ?? -1) || deadlineOrder
    })
}
