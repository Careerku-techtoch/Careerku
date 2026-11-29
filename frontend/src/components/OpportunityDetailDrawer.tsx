import { ArrowUpRight, Calendar, MapPin, Sparkles, X } from 'lucide-react'
import { useId, useLayoutEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { useCareerku } from '@/hooks'
import { formatDate, getDaysUntilDeadline } from '@/utils/format'
import { AssessmentChips } from './assessment/AssessmentChips'
import { DataOriginBadge, OpportunitySourceLink } from './assessment/DataOriginBadge'
import { RequirementList } from './assessment/RequirementList'

export function OpportunityDetailDrawer() {
  const navigate = useNavigate()
  const { selectedOpportunity, assessments, closeOpportunityDetail } = useCareerku()
  const dialogRef = useRef<HTMLDialogElement>(null)
  const closeButtonRef = useRef<HTMLButtonElement>(null)
  const titleId = useId()
  const isOpen = selectedOpportunity !== null

  useLayoutEffect(() => {
    const dialog = dialogRef.current
    if (!isOpen || !dialog) return

    const opener = document.activeElement
    dialog.showModal()
    closeButtonRef.current?.focus()

    return () => {
      dialog.close()
      if (opener instanceof HTMLElement && opener.isConnected) opener.focus({ preventScroll: true })
    }
  }, [isOpen])

  if (!selectedOpportunity) return null

  const { id, title, organization, orgInitials, orgAccent, origin, extractedAt, sourceUrl, deadline, workMode, location, description, benefitLabel, requirementItems } = selectedOpportunity
  const assessment = assessments[id]
  const activeAssessment = assessment?.opportunityId === id ? assessment : undefined
  const locationAndMode = [location, workMode].filter(Boolean).join(' · ')
  const daysLeft = deadline ? getDaysUntilDeadline(deadline) : null

  function openAssessment() {
    const search = new URLSearchParams({ opportunity: id })
    void navigate({ pathname: '/analyze', search: `?${search}` })
    closeOpportunityDetail()
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault()
        closeOpportunityDetail()
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) closeOpportunityDetail()
      }}
      className="fixed inset-y-0 right-0 left-auto m-0 h-dvh max-h-none w-full max-w-xl overflow-hidden bg-[var(--bg-card)] text-[var(--text-primary)] shadow-2xl backdrop:bg-black/40 backdrop:backdrop-blur-[2px]"
    >
      <div className="flex h-full min-w-0 flex-col">
        <header className="flex items-start justify-between gap-4 border-b border-[var(--border-subtle)] px-6 py-5">
          <div className="flex min-w-0 items-center gap-3">
            <span
              aria-hidden="true"
              className="flex size-11 shrink-0 items-center justify-center rounded-full text-sm font-bold text-white"
              style={{ backgroundColor: orgAccent }}
            >
              {orgInitials}
            </span>
            <div className="min-w-0">
              <div className="mb-1 flex flex-wrap items-center gap-2 text-xs text-[var(--text-secondary)]">
                <p className="wrap-break-word font-semibold">{organization}</p>
                <span className="rounded-full bg-[var(--bg-subtle)] px-2 py-0.5 text-[11px] font-medium">Internship</span>
              </div>
              <h2 id={titleId} className="wrap-break-word text-lg font-bold leading-snug">{title}</h2>
            </div>
          </div>
          <button
            ref={closeButtonRef}
            type="button"
            onClick={closeOpportunityDetail}
            aria-label="Close details"
            className="flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-full bg-[var(--bg-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-brand)]"
          >
            <X aria-hidden="true" className="size-4" />
          </button>
        </header>

        <div className="min-h-0 flex-1 space-y-5 overflow-y-auto px-6 py-5">
          {activeAssessment && (
            <section aria-label="Assessment overview" className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-sheet)] p-4">
              <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)]">Assessment overview</h3>
              <AssessmentChips summary={activeAssessment.summary} />
            </section>
          )}

          <dl className="grid grid-cols-2 gap-3">
            <div className="careerku-subtle rounded-xl p-3">
              <dt className="mb-1 flex items-center gap-1.5 text-[11px] text-[var(--text-muted)]">
                <Calendar aria-hidden="true" className="size-3.5" />
                Application deadline
              </dt>
              <dd className="text-xs font-bold text-[var(--text-primary)]">
                {deadline ? <time dateTime={deadline}>{formatDate(deadline)}</time> : formatDate(null)}
                {daysLeft !== null && (daysLeft < 0 ? ' (Deadline passed)' : ` (${daysLeft}d left)`)}
              </dd>
            </div>
            {locationAndMode && (
              <div className="careerku-subtle rounded-xl p-3">
                <dt className="mb-1 flex items-center gap-1.5 text-[11px] text-[var(--text-muted)]">
                  <MapPin aria-hidden="true" className="size-3.5" />
                  Location and work mode
                </dt>
                <dd className="wrap-break-word text-xs font-bold text-[var(--text-primary)]">{locationAndMode}</dd>
              </div>
            )}
          </dl>

          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-sheet)] px-3.5 py-2.5 text-xs">
            <DataOriginBadge origin={origin} extractedAt={extractedAt} sourceUrl={sourceUrl} />
            {origin === 'fixture' && (
              <OpportunitySourceLink sourceUrl={sourceUrl} label="Submitted source" note="Fixture results use pre-made data." />
            )}
          </div>

          {(description || benefitLabel) && (
            <div>
              <h3 className="mb-1.5 text-sm font-bold text-[var(--text-primary)]">Opportunity Overview</h3>
              {description && <p className="wrap-break-word whitespace-pre-wrap text-xs leading-relaxed text-[var(--text-secondary)]">{description}</p>}
              {benefitLabel && <p className="mt-2 inline-block wrap-break-word rounded-lg bg-[var(--bg-subtle)] px-2.5 py-1 text-[11px] font-semibold text-[var(--text-primary)]">Benefits: {benefitLabel}</p>}
            </div>
          )}

          <div className="space-y-3">
            <h3 className="text-sm font-bold">Requirements</h3>
            {activeAssessment ? (
              <RequirementList requirements={requirementItems} results={activeAssessment.results} />
            ) : (
              <p className="text-sm text-[var(--text-secondary)]">Assessment unavailable.</p>
            )}
          </div>
        </div>

        <footer className="flex flex-wrap items-center gap-2.5 border-t border-[var(--border-subtle)] bg-[var(--bg-sheet)] px-6 py-4">
          <button
            type="button"
            onClick={openAssessment}
            className="careerku-btn-secondary inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-full px-4 py-2.5 text-xs font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-brand)]"
          >
            <Sparkles aria-hidden="true" className="size-3.5 shrink-0 text-[var(--accent-indigo)]" />
            <span>Open assessment</span>
            <ArrowUpRight aria-hidden="true" className="size-3.5 shrink-0" />
          </button>
        </footer>
      </div>
    </dialog>
  )
}
