import { BookOpen, ExternalLink, FileText, FlaskConical } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { opportunitySchema } from '@/domain/schemas'
import type { Opportunity } from '@/domain/types'

type DataOriginBadgeProps = Pick<Opportunity, 'origin' | 'extractedAt' | 'sourceUrl'>

const origins = {
  sample: { label: 'Sample data', icon: BookOpen },
  fixture: { label: 'Fixture result', icon: FlaskConical },
  extracted: { label: 'Extracted', icon: FileText },
} satisfies Record<Opportunity['origin'], { label: string; icon: LucideIcon }>

const dateFormat = new Intl.DateTimeFormat('en', { dateStyle: 'medium' })

function getExtractionDate(timestamp: Opportunity['extractedAt']): Date | undefined {
  if (!timestamp || !opportunitySchema.shape.extractedAt.safeParse(timestamp).success) return undefined

  const date = new Date(timestamp)
  return Number.isNaN(date.getTime()) ? undefined : date
}

function getSourceLink(sourceUrl: Opportunity['sourceUrl']): string | undefined {
  const url = sourceUrl?.trim()
  if (!url || !/^https?:\/\//i.test(url)) return undefined

  try {
    return new URL(url).href
  } catch {
    return undefined
  }
}

export function OpportunitySourceLink({
  sourceUrl,
  label,
  note,
}: { sourceUrl: Opportunity['sourceUrl']; label: string; note?: string }) {
  const link = getSourceLink(sourceUrl)
  if (!link) return null

  return (
    <span className="inline-flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[var(--text-secondary)]">
      <a
        href={link}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-1 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-card)] px-3 py-1 text-[11px] font-semibold text-[var(--text-primary)] shadow-xs hover:bg-[var(--bg-subtle)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-brand)]"
      >
        {label}
        <ExternalLink aria-hidden="true" className="size-3.5 shrink-0" />
      </a>
      {note && <span>{note}</span>}
    </span>
  )
}

export function DataOriginBadge({ origin, extractedAt, sourceUrl }: DataOriginBadgeProps) {
  const { label, icon: OriginIcon } = origins[origin]
  const date = origin === 'extracted' ? getExtractionDate(extractedAt) : undefined

  return (
    <span className="inline-flex max-w-full flex-wrap items-center gap-2">
      <span className="inline-flex min-w-0 items-center gap-1 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-2.5 py-1 text-[11px] font-semibold text-[var(--text-secondary)]">
        <OriginIcon aria-hidden="true" className="size-3.5 shrink-0" />
        <span>
          {label}
          {date && <> <time dateTime={date.toISOString()}>{dateFormat.format(date)}</time></>}
        </span>
      </span>
      {origin === 'extracted' && <OpportunitySourceLink sourceUrl={sourceUrl} label="View source" />}
    </span>
  )
}
