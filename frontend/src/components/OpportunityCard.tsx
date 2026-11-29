import { ArrowUpRight, MapPin } from 'lucide-react'
import type { AssessmentResult, Opportunity } from '@/domain/types'
import { formatDate, getDaysUntilDeadline } from '@/utils/format'
import { AssessmentChips } from './assessment/AssessmentChips'
import { DataOriginBadge } from './assessment/DataOriginBadge'

interface OpportunityCardProps {
  opportunity: Opportunity
  assessment: AssessmentResult | undefined
  supportedCount?: number
  onViewDetails: (id: string) => void
}

export function OpportunityCard({ opportunity, assessment, supportedCount, onViewDetails }: OpportunityCardProps) {
  const { id, orgAccent, orgInitials, organization, location, workMode, title, summary, deadline } = opportunity
  const assessmentSummary = assessment?.opportunityId === id ? assessment.summary : undefined
  const assessmentHref = `/analyze?${new URLSearchParams({ opportunity: id })}`
  const daysLeft = deadline ? getDaysUntilDeadline(deadline) : null

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-sheet)] transition-all hover:border-[var(--border-strong)] hover:shadow-sm motion-safe:hover:-translate-y-0.5">
      <div className="h-[3px] w-full shrink-0 bg-[var(--cat-internship)]" />
      <div className="flex flex-1 flex-col p-5">
        <div className="flex min-h-[42px] min-w-0 flex-wrap items-center justify-between gap-2.5">
          <div className="flex min-w-0 flex-[1_1_9rem] items-center gap-2.5">
            <span
              aria-hidden="true"
              className="flex size-8 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white"
              style={{ backgroundColor: orgAccent }}
            >
              {orgInitials}
            </span>
            <div className="min-w-0">
              <p className="wrap-break-word text-xs font-semibold text-[var(--text-primary)]">{organization}</p>
              <p className="text-xs text-[var(--text-secondary)]">{workMode ? `Internship · ${workMode}` : 'Internship'}</p>
            </div>
          </div>
          <div className="flex max-w-full shrink-0 flex-col items-end">
            <svg viewBox="0 0 56 56" fill="none" aria-hidden="true" className="size-13 shrink-0">
              <path
                d="M 31.24 12.81 A 18 18 0 1 0 42.46 30.76"
                stroke="var(--text-primary)"
                strokeWidth="4.6"
                strokeLinecap="butt"
              />
              <polygon points="48,7 40.5,22 33,14.5" className="fill-[#059669] dark:fill-[#10b981]" />
              <polygon points="29,26 33,14.5 40.5,22" className="fill-[#059669]/45 dark:fill-[#10b981]/45" />
            </svg>
            <div
              className={opportunity.origin === 'sample'
                ? 'flex w-13 justify-center whitespace-nowrap [&>span]:max-w-none [&>span>span]:border-0 [&>span>span]:bg-transparent [&>span>span]:p-0 [&>span>span]:font-normal [&_svg]:hidden'
                : 'flex max-w-full justify-end'}
            >
              <DataOriginBadge origin={opportunity.origin} extractedAt={opportunity.extractedAt} sourceUrl={opportunity.sourceUrl} />
            </div>
          </div>
        </div>

        <h3 className="mt-3 wrap-break-word text-base font-bold leading-snug text-[var(--text-primary)]">
          <button
            type="button"
            onClick={() => onViewDetails(id)}
            className="cursor-pointer rounded-sm text-left group-hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-brand)]"
          >
            {title}
          </button>
        </h3>
        {summary && <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[var(--text-secondary)]">{summary}</p>}

        {location && (
          <div className="mt-4">
            <span className="inline-flex min-w-0 items-center gap-1 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-card)] px-2.5 py-1 text-xs text-[var(--text-secondary)]">
              <MapPin aria-hidden="true" className="size-3 shrink-0" />
              <span className="wrap-break-word">{location}</span>
            </span>
          </div>
        )}

        <div className="mt-3 mb-4 flex-1 space-y-2">
          {assessmentSummary ? <AssessmentChips summary={assessmentSummary} /> : (
            <p className="text-xs text-[var(--text-secondary)]">Assessment unavailable.</p>
          )}
          {assessmentSummary && supportedCount !== undefined && (
            <p className="text-xs text-[var(--text-secondary)]">
              {supportedCount} {supportedCount === 1 ? 'requirement' : 'requirements'} supported
            </p>
          )}
        </div>

        <div className="space-y-3 border-t border-[var(--border-subtle)] pt-3.5">
          <p className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--text-secondary)]">
            <span>{deadline ? <>Due <time dateTime={deadline}>{formatDate(deadline)}</time></> : formatDate(null)}</span>
            {daysLeft !== null && (
              daysLeft < 0 ? (
                <span className="font-semibold text-[var(--status-danger-text)]">Deadline passed</span>
              ) : (
                <span className={`font-semibold tabular-nums ${daysLeft <= 14 ? 'text-[var(--status-danger-text)]' : ''}`}>
                  D-{daysLeft}
                </span>
              )
            )}
          </p>
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => onViewDetails(id)}
              className="careerku-btn-secondary cursor-pointer rounded-full px-2 py-2 text-xs font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-brand)]"
            >
              View details
            </button>
            <a
              href={assessmentHref}
              className="careerku-btn-primary inline-flex items-center justify-center gap-1 rounded-full px-2 py-2 text-center text-xs font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-brand)]"
            >
              Assessment
              <ArrowUpRight aria-hidden="true" className="size-3.5 shrink-0" />
            </a>
          </div>
        </div>
      </div>
    </article>
  )
}
