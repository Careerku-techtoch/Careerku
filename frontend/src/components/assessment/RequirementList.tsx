import type { Dimension, RequirementItem, RequirementResult } from '@/domain/types'
import { RequirementStatusBadge } from './RequirementStatusBadge'

const dimensions = [
  { id: 'formal', label: 'Formal Eligibility' },
  { id: 'competency', label: 'Competency Match' },
  { id: 'other', label: 'Other Requirements' },
] as const satisfies readonly { id: Dimension; label: string }[]

interface RequirementListProps {
  requirements: readonly RequirementItem[]
  results: readonly RequirementResult[]
}

export function RequirementList({ requirements, results }: RequirementListProps) {
  if (results.length === 0) {
    return <p className="text-sm text-[var(--text-secondary)]">No assessed requirements.</p>
  }

  const requirementsById = new Map(requirements.map((item) => [item.id, item]))
  const groups: Record<Dimension, RequirementResult[]> = { formal: [], competency: [], other: [] }
  for (const result of results) groups[result.dimension].push(result)

  return (
    <div className="space-y-5">
      {dimensions.map(({ id, label }) => {
        const group = groups[id]
        if (group.length === 0) return null

        return (
          <section key={id}>
            <h3 className="mb-2 text-sm font-semibold text-[var(--text-primary)]">{label}</h3>
            <ul className="space-y-2">
              {group.map((result) => {
                const item = requirementsById.get(result.requirementId)
                const isPreferred = item?.importance === 'preferred'
                const needsVerification = item?.needsVerification === true
                const sourceText = item?.sourceText

                return (
                  <li
                    key={result.requirementId}
                    className="min-w-0 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-4"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <h4 className="min-w-0 wrap-break-word text-sm font-semibold text-[var(--text-primary)]">
                        {item?.label ?? result.requirementId}
                      </h4>
                      <RequirementStatusBadge status={result.status} dimension={result.dimension} />
                    </div>
                    {(isPreferred || needsVerification) && (
                      <div className="mt-2 flex flex-wrap gap-1.5 text-xs font-medium">
                        {isPreferred && (
                          <span className="rounded-full bg-[var(--bg-subtle)] px-2 py-0.5 text-[var(--text-secondary)]">
                            Preferred
                          </span>
                        )}
                        {needsVerification && (
                          <span className="rounded-full bg-[var(--status-warning-soft)] px-2 py-0.5 text-[var(--status-warning-text)]">
                            Needs verification
                          </span>
                        )}
                      </div>
                    )}
                    <p className="mt-1 wrap-break-word text-xs leading-relaxed text-[var(--text-secondary)]">{result.reason}</p>
                    {sourceText?.trim() && (
                      <details className="mt-2 text-sm text-[var(--text-secondary)]">
                        <summary className="w-fit cursor-pointer rounded-sm font-medium text-[var(--text-primary)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-brand)]">
                          Source text
                        </summary>
                        <blockquote className="mt-2 border-s-2 border-[var(--border-subtle)] ps-3 wrap-break-word whitespace-pre-wrap">
                          {sourceText}
                        </blockquote>
                      </details>
                    )}
                  </li>
                )
              })}
            </ul>
          </section>
        )
      })}
    </div>
  )
}
