import { Link2, ListChecks, Puzzle } from 'lucide-react'
import type { AssessmentSummary as AssessmentSummaryData } from '@/domain/types'

export function AssessmentSummary({ summary }: { summary: AssessmentSummaryData }) {
  const { formal, competencyMatch, evidenceSufficiency } = summary
  const panels = [
    {
      title: 'Formal Eligibility',
      icon: ListChecks,
      total: formal.total,
      emptyLabel: 'No formal requirements',
      metrics: [
        { label: 'Total requirements', count: formal.total },
        { label: 'Met', count: formal.meets },
        { label: 'Unmet', count: formal.doesNotMeet },
        { label: 'Unable to assess', count: formal.unableToAssess },
      ],
    },
    {
      title: 'Competency Match',
      icon: Puzzle,
      total: competencyMatch.total,
      emptyLabel: 'No competency requirements',
      metrics: [
        { label: 'Total competencies', count: competencyMatch.total },
        { label: 'Stated', count: competencyMatch.stated },
        { label: 'Not stated', count: competencyMatch.notStated },
      ],
    },
    {
      title: 'Evidence Sufficiency',
      icon: Link2,
      total: evidenceSufficiency.totalStated,
      emptyLabel: 'No stated competencies',
      metrics: [
        { label: 'Stated competencies', count: evidenceSufficiency.totalStated },
        { label: 'With link', count: evidenceSufficiency.withLink },
        { label: 'Without link', count: evidenceSufficiency.withoutLink },
        { label: 'No evidence', count: evidenceSufficiency.none },
      ],
    },
  ]

  return (
    <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
      {panels.map(({ title, icon: Icon, total, emptyLabel, metrics }) => (
        <section
          key={title}
          className="min-w-0 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-4 text-[var(--text-primary)]"
        >
          <h3 className="flex items-center gap-2 text-sm font-semibold">
            <Icon aria-hidden="true" className="size-4 shrink-0 text-[var(--text-secondary)]" />
            {title}
          </h3>
          {total === 0 ? (
            <p className="mt-3 text-sm text-[var(--text-secondary)]">{emptyLabel}</p>
          ) : (
            <dl className="mt-3 space-y-2 text-sm">
              {metrics.map(({ label, count }) => (
                <div key={label} className="flex items-baseline justify-between gap-3">
                  <dt className="text-[var(--text-secondary)]">{label}</dt>
                  <dd className="font-medium tabular-nums">{count}</dd>
                </div>
              ))}
            </dl>
          )}
        </section>
      ))}
    </div>
  )
}
