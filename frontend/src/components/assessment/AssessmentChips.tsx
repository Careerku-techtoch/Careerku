import { Link2, ListChecks, Puzzle } from 'lucide-react'
import type { AssessmentSummary as AssessmentSummaryData } from '@/domain/types'

export function AssessmentChips({ summary }: { summary: AssessmentSummaryData }) {
  const { formal, competencyMatch, evidenceSufficiency } = summary
  const chips = [
    {
      id: 'formal',
      icon: ListChecks,
      label: formal.total === 0 ? 'No formal requirements' : `Formal ${formal.meets}/${formal.total} met`,
    },
    {
      id: 'competency',
      icon: Puzzle,
      label: competencyMatch.total === 0
        ? 'No competency requirements'
        : `Competency ${competencyMatch.stated}/${competencyMatch.total} stated`,
    },
    {
      id: 'evidence',
      icon: Link2,
      label: evidenceSufficiency.totalStated === 0
        ? 'No stated competencies'
        : `Evidence ${evidenceSufficiency.withLink}/${evidenceSufficiency.totalStated} with link`,
    },
  ]

  return (
    <ul aria-label="Assessment summary" className="flex flex-wrap items-center gap-1.5 text-xs text-[var(--text-secondary)]">
      {chips.map(({ id, icon: Icon, label }, index) => (
        <li key={id} className="inline-flex min-w-0 items-center gap-1.5">
          {index > 0 && <span aria-hidden="true">·</span>}
          <span className="inline-flex items-center gap-1 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-2.5 py-1">
            <Icon aria-hidden="true" className="size-3.5 shrink-0" />
            {label}
          </span>
        </li>
      ))}
    </ul>
  )
}
