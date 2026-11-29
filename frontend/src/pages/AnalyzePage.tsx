import { useEffect, useId, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { ActionPlanPanel } from '@/components/assessment/ActionPlanPanel'
import { AssessmentSummary } from '@/components/assessment/AssessmentSummary'
import { DataOriginBadge, OpportunitySourceLink } from '@/components/assessment/DataOriginBadge'
import { EvidenceForm } from '@/components/assessment/EvidenceForm'
import { EvidenceList } from '@/components/assessment/EvidenceList'
import { ReassessmentPanel } from '@/components/assessment/ReassessmentPanel'
import { RequirementList } from '@/components/assessment/RequirementList'
import { deriveActionTasks } from '@/domain/actions'
import type { Opportunity } from '@/domain/types'
import { useCareerku } from '@/hooks'

const panelClass = 'careerku-card min-w-0 space-y-4 rounded-2xl p-4 sm:p-6'
const headingClass = 'text-base font-semibold text-[var(--text-primary)]'
const primaryButton = 'careerku-btn-primary rounded-full px-4 py-2 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-brand)]'
const messageClass = 'text-sm text-[var(--text-secondary)]'

interface EvidenceRequest {
  requirementId: string
  skill: string
}

export function AnalyzePage() {
  const { opportunities } = useCareerku()
  const [searchParams, setSearchParams] = useSearchParams()
  const selectId = useId()
  const requestedId = searchParams.get('opportunity')
  const activeOpportunity = requestedId
    ? opportunities.find(({ id }) => id === requestedId)
    : opportunities[0]

  function selectOpportunity(id: string) {
    if (!opportunities.some((opportunity) => opportunity.id === id)) return

    const nextParams = new URLSearchParams(searchParams)
    nextParams.set('opportunity', id)
    setSearchParams(nextParams)
  }

  return (
    <div className="space-y-5 pb-6 pt-2">
      <header className={panelClass}>
        <div className="space-y-1">
          <h1 className="text-2xl font-bold tracking-tight text-[var(--text-primary)] sm:text-3xl">Assessment</h1>
          <p className={messageClass}>Rule-based assessment against this opportunity's requirements.</p>
        </div>
        {opportunities.length > 0 ? (
          <div className="grid max-w-xl gap-1.5">
            <label htmlFor={selectId} className="text-sm font-medium text-[var(--text-primary)]">Opportunity</label>
            <select
              id={selectId}
              value={activeOpportunity?.id ?? ''}
              onChange={(event) => selectOpportunity(event.currentTarget.value)}
              className="w-full min-w-0 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-sheet)] px-3 py-2 text-sm text-[var(--text-primary)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-brand)]"
            >
              <option value="" disabled>Choose an opportunity</option>
              {opportunities.map(({ id, title, organization }) => (
                <option key={id} value={id}>{title} · {organization}</option>
              ))}
            </select>
          </div>
        ) : (
          <p role="status" className={messageClass}>No opportunities are available to assess.</p>
        )}
        {activeOpportunity ? (
          <div className="flex flex-col items-start gap-2">
            <DataOriginBadge
              origin={activeOpportunity.origin}
              extractedAt={activeOpportunity.extractedAt}
              sourceUrl={activeOpportunity.sourceUrl}
            />
            {activeOpportunity.origin === 'fixture' && (
              <OpportunitySourceLink
                sourceUrl={activeOpportunity.sourceUrl}
                label="Submitted source"
                note="Fixture results use pre-made data."
              />
            )}
          </div>
        ) : requestedId && opportunities.length > 0 && (
          <p role="status" className={messageClass}>Opportunity not found. Choose an opportunity to view its assessment.</p>
        )}
      </header>

      {activeOpportunity && <OpportunityAssessment key={activeOpportunity.id} opportunity={activeOpportunity} />}
    </div>
  )
}

function OpportunityAssessment({ opportunity }: { opportunity: Opportunity }) {
  const { assessments, profile, plans, snapshots, startPlan, addEvidence, removeEvidence, reassess } = useCareerku()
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
  const plan = plans[id]
  const baseline = plan?.opportunityId === id
    ? history.find((snapshot) => snapshot.id === plan.baselineSnapshotId && snapshot.label === 'baseline')
    : undefined
  const { tasks, blockers } = deriveActionTasks({ opportunity, current, profile, baseline: baseline?.entries })
  const evidenceIds = new Set(current.results.flatMap((result) => result.evidenceIds))
  const evidence = profile.evidence.filter((item) => evidenceIds.has(item.id))

  return (
    <>
      <section aria-labelledby="assessment-summary-heading" className={panelClass}>
        <h2 id="assessment-summary-heading" className="sr-only">Assessment summary</h2>
        <AssessmentSummary summary={current.summary} />
      </section>
      <section aria-labelledby="requirements-heading" className={panelClass}>
        <h2 id="requirements-heading" className={headingClass}>Requirements</h2>
        <RequirementList requirements={requirementItems} results={current.results} />
      </section>
      <div className={panelClass}>
        {baseline ? (
          <p role="status" className={messageClass}>Preparation plan started.</p>
        ) : (
          <button type="button" onClick={() => startPlan(id)} className={primaryButton}>
            Start preparation plan
          </button>
        )}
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
      <section aria-labelledby="profile-evidence-heading" className={panelClass}>
        <h2 id="profile-evidence-heading" ref={evidenceHeading} tabIndex={-1} className={headingClass}>
          Profile evidence for this opportunity
        </h2>
        <EvidenceList evidence={evidence} onRemove={removeEvidence} />
      </section>
      <div className={panelClass}>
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
