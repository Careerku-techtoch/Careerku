import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { ClipboardCheck, Sparkles } from 'lucide-react'
import { useSearchParams } from 'react-router-dom'
import { HighMatchGlyph, MatchIndexGlyph, PortfolioSprintGlyph, SkillGapGlyph } from '@/components/DashboardIcons'
import { ActionPlanPanel } from '@/components/assessment/ActionPlanPanel'
import { AssessmentSummary } from '@/components/assessment/AssessmentSummary'
import { DataOriginBadge, OpportunitySourceLink } from '@/components/assessment/DataOriginBadge'
import { EvidenceForm } from '@/components/assessment/EvidenceForm'
import { EvidenceList } from '@/components/assessment/EvidenceList'
import { ReassessmentPanel } from '@/components/assessment/ReassessmentPanel'
import { RequirementList } from '@/components/assessment/RequirementList'
import { deriveActionTasks } from '@/domain/actions'
import type { AssessmentSnapshot, Opportunity } from '@/domain/types'
import { useCareerku } from '@/hooks'
import { formatDate } from '@/utils/format'

gsap.registerPlugin(ScrollTrigger)

const panelClass = 'careerku-card min-w-0 space-y-4 rounded-3xl p-5 sm:p-6'
const headingClass = 'text-base font-bold text-[var(--text-primary)]'
const focusClass = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-brand)]'
const primaryButton = `careerku-btn-primary cursor-pointer inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold sm:text-sm ${focusClass}`
const messageClass = 'text-sm text-[var(--text-secondary)]'

interface EvidenceRequest {
  requirementId: string
  skill: string
}

export function AnalyzePage() {
  const { opportunities, assessments, plans, snapshots, startPlan, openOpportunityDetail } = useCareerku()
  const [searchParams, setSearchParams] = useSearchParams()
  const selectId = useId()
  const pageRef = useRef<HTMLElement>(null)
  const requestedId = searchParams.get('opportunity')
  const activeOpportunity = requestedId
    ? opportunities.find(({ id }) => id === requestedId)
    : opportunities[0]

  const prevRoleIdRef = useRef<string | null>(activeOpportunity?.id ?? null)

  useLayoutEffect(() => {
    if (!pageRef.current) return

    const mm = gsap.matchMedia()
    mm.add(
      '(prefers-reduced-motion: no-preference)',
      () => {
        const tl = gsap.timeline({ defaults: { ease: 'power3.out' } })
        tl.from('[data-anim="header"]', {
          y: 16,
          opacity: 0,
          duration: 0.45,
          clearProps: 'transform',
        })
          .from(
            pageRef.current?.querySelectorAll('[data-anim="kpi-card"]') ?? [],
            {
              y: 20,
              opacity: 0,
              scale: 0.98,
              duration: 0.48,
              stagger: 0.06,
              clearProps: 'transform',
            },
            '-=0.28',
          )
          .from(
            '[data-anim="selector-panel"]',
            {
              y: 22,
              opacity: 0,
              duration: 0.5,
              clearProps: 'transform',
            },
            '+=0.05',
          )
          .from(
            pageRef.current?.querySelectorAll('[data-anim="selector-item"]') ?? [],
            {
              y: 14,
              opacity: 0,
              duration: 0.4,
              stagger: 0.06,
              clearProps: 'transform',
            },
            '-=0.3',
          )
          .from(
            pageRef.current?.querySelectorAll('[data-anim="analysis-panel"]') ?? [],
            {
              y: 22,
              opacity: 0,
              duration: 0.5,
              stagger: 0.08,
              clearProps: 'transform',
            },
            '-=0.4',
          )

        gsap.utils.toArray<HTMLElement>(pageRef.current?.querySelectorAll('[data-anim="lower-panel"]') ?? []).forEach((el) => {
          gsap.from(el, {
            y: 24,
            opacity: 0,
            duration: 0.52,
            ease: 'power3.out',
            clearProps: 'transform',
            scrollTrigger: { trigger: el, start: 'top 90%', once: true },
          })
        })
      },
      pageRef,
    )
    return () => mm.revert()
  }, [])

  const activeOpportunityId = activeOpportunity?.id ?? null
  useLayoutEffect(() => {
    if (!activeOpportunityId || !pageRef.current) return
    if (prevRoleIdRef.current === activeOpportunityId) return
    prevRoleIdRef.current = activeOpportunityId

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const panels = pageRef.current.querySelectorAll(
      '[data-anim="analysis-panel"], [data-anim="lower-panel"]',
    )
    if (panels.length > 0) {
      gsap.fromTo(
        panels,
        { y: 12, opacity: 0.3 },
        {
          y: 0,
          opacity: 1,
          duration: 0.34,
          stagger: 0.05,
          ease: 'power2.out',
          clearProps: 'transform',
          overwrite: 'auto',
        },
      )
    }
  }, [activeOpportunityId])

  function selectOpportunity(id: string) {
    if (!opportunities.some((opportunity) => opportunity.id === id)) return

    const nextParams = new URLSearchParams(searchParams)
    nextParams.set('opportunity', id)
    setSearchParams(nextParams)
  }

  const current = activeOpportunity ? assessments[activeOpportunity.id] : undefined
  const plan = activeOpportunity ? plans[activeOpportunity.id] : undefined
  const baseline = plan && plan.opportunityId === activeOpportunity?.id
    ? snapshots.find(({ id, opportunityId, label }) => id === plan.baselineSnapshotId && opportunityId === plan.opportunityId && label === 'baseline')
    : undefined
  const stats = current && activeOpportunity ? [
    {
      label: 'Opportunity',
      value: activeOpportunity.requirementItems.length,
      detail: 'Listed requirements · Open details',
      icon: MatchIndexGlyph,
      action: () => openOpportunityDetail(activeOpportunity.id),
    },
    {
      label: 'Formal eligibility',
      value: current.summary.formal.total ? current.summary.formal.meets + '/' + current.summary.formal.total : '—',
      detail: 'Formal requirements met',
      icon: HighMatchGlyph,
      action: () => scrollToPanel('requirements-heading'),
    },
    {
      label: 'Competency match',
      value: current.summary.competencyMatch.total ? current.summary.competencyMatch.stated + '/' + current.summary.competencyMatch.total : '—',
      detail: 'Competencies stated',
      icon: SkillGapGlyph,
      action: () => scrollToPanel('requirements-heading'),
    },
    {
      label: 'Evidence sufficiency',
      value: current.summary.evidenceSufficiency.totalStated ? current.summary.evidenceSufficiency.withLink + '/' + current.summary.evidenceSufficiency.totalStated : '—',
      detail: 'Stated competencies with linked evidence',
      icon: PortfolioSprintGlyph,
      action: () => scrollToPanel('profile-evidence-heading'),
    },
  ] : []

  function scrollToPanel(id: string) {
    const behavior = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'
    document.getElementById(id)?.scrollIntoView({ behavior })
  }

  return (
    <section ref={pageRef} aria-labelledby="assessment-heading" className="space-y-6 pb-6 pt-2">
      <header data-anim="header" className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 id="assessment-heading" className="text-2xl font-bold tracking-tight text-[var(--text-primary)] sm:text-3xl">Assessment</h1>
          <p className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-[var(--text-secondary)]">
            <Sparkles aria-hidden="true" className="size-4 shrink-0 text-[var(--accent-indigo)]" />
            <span>Rule-based assessment against this opportunity's requirements.</span>
          </p>
        </div>
        {activeOpportunity && current?.opportunityId === activeOpportunity.id && (
          <div className="flex flex-wrap items-center gap-2.5">
            {baseline ? (
              <p role="status" className="rounded-full bg-[var(--status-success-soft)] px-4 py-2 text-xs font-semibold text-[var(--status-success-text)]">Preparation plan started.</p>
            ) : (
              <button
                type="button"
                onClick={() => startPlan(activeOpportunity.id)}
                className={primaryButton}
              >
                <ClipboardCheck aria-hidden="true" className="size-4" />
                <span>Start preparation plan</span>
              </button>
            )}
          </div>
        )}
      </header>

      {stats.length > 0 && (
        <div role="group" aria-label="Active internship summary" className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {stats.map(({ label, value, detail, icon: Icon, action }) => (
            <div key={label} data-anim="kpi-card" className="h-full">
              <button
                type="button"
                onClick={action}
                className="careerku-card group flex h-full min-h-[150px] w-full cursor-pointer flex-col justify-between rounded-2xl p-5 text-left transition-all hover:border-[var(--border-strong)]"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold uppercase tracking-wide text-[var(--text-secondary)]">{label}</span>
                  <Icon className="h-6 w-6 shrink-0 text-[var(--text-primary)] transition-transform duration-200 group-hover:scale-110" />
                </div>
                <div className="mt-3 min-w-0">
                  <p className="wrap-break-word text-3xl font-bold tabular-nums text-[var(--text-primary)]">{value}</p>
                  <p className="mt-1 text-xs text-[var(--text-secondary)]">{detail}</p>
                </div>
              </button>
            </div>
          ))}
        </div>
      )}

      <div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-12">
        <aside data-anim="selector-panel" aria-labelledby="select-internship-heading" className={`${panelClass} xl:col-span-4`}>
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 id="select-internship-heading" className={headingClass}>Select internship</h2>
              <p className="mt-0.5 text-xs text-[var(--text-secondary)]">Choose an opportunity to assess its requirements.</p>
            </div>
            <span className="shrink-0 rounded-full bg-[var(--bg-sheet)] px-3 py-1 text-xs font-semibold text-[var(--text-secondary)]">
              {opportunities.length} {opportunities.length === 1 ? 'role' : 'roles'}
            </span>
          </div>
          {opportunities.length > 0 ? (
            <>
              <div className="grid gap-1.5 xl:hidden">
                <label htmlFor={selectId} className="text-sm font-medium text-[var(--text-primary)]">Opportunity</label>
                <select
                  id={selectId}
                  value={activeOpportunity?.id ?? ''}
                  onChange={(event) => selectOpportunity(event.currentTarget.value)}
                  className={`w-full min-w-0 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-sheet)] px-3 py-2 text-sm text-[var(--text-primary)] ${focusClass}`}
                >
                  <option value="" disabled>Choose an opportunity</option>
                  {opportunities.map(({ id, title, organization }) => (
                    <option key={id} value={id}>{title} · {organization}</option>
                  ))}
                </select>
              </div>

              <ul className="hidden space-y-3 xl:block">
                {opportunities.map(({ id, title, organization, orgAccent, orgInitials, deadline }) => {
                  const selected = id === activeOpportunity?.id
                  return (
                    <li key={id} data-anim="selector-item">
                      <button
                        type="button"
                        aria-pressed={selected}
                        onClick={() => selectOpportunity(id)}
                        className={`w-full cursor-pointer overflow-hidden rounded-2xl border text-left ${focusClass} ${
                          selected
                            ? 'border-[var(--text-primary)] bg-[var(--bg-card)] shadow-sm'
                            : 'border-[var(--border-subtle)] bg-[var(--bg-sheet)] hover:border-[var(--border-strong)]'
                        }`}
                      >
                        <div className="h-[3px] bg-[var(--cat-internship)]" />
                        <div className="space-y-2 p-3.5">
                          <div className="flex min-w-0 items-center gap-2">
                            <span aria-hidden="true" className="flex size-7 shrink-0 items-center justify-center rounded-full text-[11px] font-bold text-white" style={{ backgroundColor: orgAccent }}>
                              {orgInitials}
                            </span>
                            <span className="wrap-break-word text-xs font-semibold text-[var(--text-secondary)]">{organization}</span>
                          </div>
                          <p className="wrap-break-word text-sm font-bold text-[var(--text-primary)]">{title}</p>
                          <p className="text-xs text-[var(--text-secondary)]">
                            {deadline ? <>Due <time dateTime={deadline}>{formatDate(deadline)}</time></> : formatDate(null)}
                          </p>
                        </div>
                      </button>
                    </li>
                  )
                })}
              </ul>
            </>
          ) : (
            <p role="status" className={messageClass}>No opportunities are available to assess.</p>
          )}
        </aside>

        {activeOpportunity ? (
          <div className="min-w-0 space-y-5 xl:col-span-8">
            <OpportunityAssessment key={activeOpportunity.id} opportunity={activeOpportunity} baseline={baseline} />
          </div>
        ) : requestedId && opportunities.length > 0 && (
          <p role="status" className={`${panelClass} ${messageClass} xl:col-span-8`}>Opportunity not found. Choose an opportunity to view its assessment.</p>
        )}
      </div>
    </section>
  )
}

function OpportunityAssessment({ opportunity, baseline }: { opportunity: Opportunity; baseline: AssessmentSnapshot | undefined }) {
  const { assessments, profile, snapshots, addEvidence, removeEvidence, reassess } = useCareerku()
  const [evidenceRequest, setEvidenceRequest] = useState<EvidenceRequest | null>(null)
  const formHeading = useRef<HTMLHeadingElement>(null)
  const evidenceHeading = useRef<HTMLHeadingElement>(null)
  const { id, requirementItems } = opportunity

  useEffect(() => {
    if (evidenceRequest) formHeading.current?.focus()
  }, [evidenceRequest])

  const current = assessments[id]
  if (current?.opportunityId !== id) {
    return <p role="status" className={messageClass}>Assessment unavailable for this opportunity.</p>
  }

  const history = snapshots.filter((snapshot) => snapshot.opportunityId === id)
  const { tasks, blockers } = deriveActionTasks({ opportunity, current, profile, baseline: baseline?.entries })
  const evidenceIds = new Set(current.results.flatMap((result) => result.evidenceIds))
  const evidence = profile.evidence.filter((item) => evidenceIds.has(item.id))

  return (
    <>
      <section data-anim="analysis-panel" aria-labelledby="active-opportunity-heading" className={panelClass}>
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex min-w-0 items-center gap-3.5">
            <span aria-hidden="true" className="flex size-12 shrink-0 items-center justify-center rounded-2xl text-sm font-bold text-white" style={{ backgroundColor: opportunity.orgAccent }}>
              {opportunity.orgInitials}
            </span>
            <div className="min-w-0">
              <p className="wrap-break-word text-xs font-semibold text-[var(--text-secondary)]">
                {[opportunity.organization, opportunity.location, opportunity.workMode].filter(Boolean).join(' · ')}
              </p>
              <h2 id="active-opportunity-heading" className="mt-0.5 wrap-break-word text-lg font-bold text-[var(--text-primary)] sm:text-xl">{opportunity.title}</h2>
            </div>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <DataOriginBadge origin={opportunity.origin} extractedAt={opportunity.extractedAt} sourceUrl={opportunity.sourceUrl} />
          {opportunity.origin === 'fixture' && (
            <OpportunitySourceLink
              sourceUrl={opportunity.sourceUrl}
              label="Submitted source"
              note="Fixture results use pre-made data."
            />
          )}
        </div>
        <AssessmentSummary summary={current.summary} />
      </section>
      <div data-anim="analysis-panel" className="grid grid-cols-1 items-start gap-5 md:grid-cols-2">
        <section aria-labelledby="requirements-heading" className={panelClass}>
          <h2 id="requirements-heading" className={headingClass}>Requirements</h2>
          <RequirementList requirements={requirementItems} results={current.results} />
        </section>
        <section aria-labelledby="profile-evidence-heading" className={panelClass}>
          <h2 id="profile-evidence-heading" ref={evidenceHeading} tabIndex={-1} className={headingClass}>
            Profile evidence for this opportunity
          </h2>
          <EvidenceList evidence={evidence} onRemove={removeEvidence} />
        </section>
      </div>
      <div id="action-plan" data-anim="lower-panel" className={panelClass}>
        <ActionPlanPanel
          tasks={tasks}
          blockers={blockers}
          requirements={requirementItems}
          evidence={profile.evidence}
          onAddEvidence={setEvidenceRequest}
        />
      </div>
      {evidenceRequest && (
        <section aria-labelledby="add-evidence-heading" className={panelClass}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 id="add-evidence-heading" ref={formHeading} tabIndex={-1} className={headingClass}>Add evidence</h2>
            <button
              type="button"
              onClick={() => {
                setEvidenceRequest(null)
                evidenceHeading.current?.focus()
              }}
              className="careerku-btn-secondary rounded-full px-4 py-2 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-brand)]"
            >
              Cancel
            </button>
          </div>
          <EvidenceForm
            key={evidenceRequest.requirementId}
            prefillSkill={evidenceRequest.skill}
            onSubmit={(draft) => {
              addEvidence(draft)
              setEvidenceRequest(null)
              evidenceHeading.current?.focus()
            }}
          />
        </section>
      )}
      <div data-anim="lower-panel" className={panelClass}>
        <ReassessmentPanel
          opportunityId={id}
          requirements={requirementItems}
          snapshots={history}
          baselineSnapshotId={baseline?.id}
          onReassess={reassess}
        />
      </div>
    </>
  )
}
