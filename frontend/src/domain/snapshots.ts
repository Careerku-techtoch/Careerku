import type { AssessmentResult, RequirementChange, RequirementStatus, SnapshotEntry } from './types'

const COMPETENCY_STATUS_ORDER: readonly RequirementStatus[] = [
  'not_stated',
  'evidence_needed',
  'partial',
  'supported',
]

function getDirection(from: RequirementStatus, to: RequirementStatus): RequirementChange['direction'] {
  const fromIndex = COMPETENCY_STATUS_ORDER.indexOf(from)
  const toIndex = COMPETENCY_STATUS_ORDER.indexOf(to)

  if (fromIndex !== -1 && toIndex !== -1) {
    return toIndex > fromIndex ? 'improved' : 'regressed'
  }
  if (fromIndex !== -1 || toIndex !== -1) return 'changed'

  if (to === 'meets') return 'improved'
  if (from === 'meets') return 'regressed'
  return 'changed'
}

export function toSnapshotEntries(r: AssessmentResult): SnapshotEntry[] {
  return r.results.map(({ requirementId, status }) => ({ requirementId, status }))
}

export function diffEntries(prev: SnapshotEntry[], curr: SnapshotEntry[]): RequirementChange[] {
  const previousById = new Map(prev.map(({ requirementId, status }) => [requirementId, status]))
  const changes: RequirementChange[] = []

  for (const { requirementId, status: to } of curr) {
    const from = previousById.get(requirementId)
    if (from === undefined || from === to) continue

    changes.push({ requirementId, from, to, direction: getDirection(from, to) })
  }

  return changes
}
