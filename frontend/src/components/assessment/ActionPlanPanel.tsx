import { Check, Circle, Plus } from 'lucide-react'
import { useId } from 'react'
import type { ActionTask, EvidenceItem, RequirementItem, RequirementResult } from '@/domain/types'
import { RequirementStatusBadge } from './RequirementStatusBadge'

interface ActionPlanPanelProps {
  tasks: readonly ActionTask[]
  blockers: readonly RequirementResult[]
  requirements: readonly RequirementItem[]
  evidence: readonly EvidenceItem[]
  onAddEvidence: (request: { requirementId: string; skill: string }) => void
}

const cardClass = 'min-w-0 space-y-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-3 sm:p-4'
const actionClass = 'inline-flex w-fit items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] px-3 py-2 text-sm font-medium text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-brand)]'
const statusTones = {
  open: 'border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--text-secondary)]',
  done: 'border-[var(--status-success-border)] bg-[var(--status-success-soft)] text-[var(--status-success-text)]',
}

export function ActionPlanPanel({ tasks, blockers, requirements, evidence, onAddEvidence }: ActionPlanPanelProps) {
  const titleId = useId()
  const blockersId = useId()
  const requirementsById = new Map(requirements.map((requirement) => [requirement.id, requirement]))
  const evidenceById = new Map(evidence.map((item) => [item.id, item]))

  return (
    <section aria-labelledby={titleId} className="min-w-0 space-y-4">
      <h2 id={titleId} className="text-base font-semibold text-[var(--text-primary)]">Action plan</h2>
      {tasks.length === 0 ? (
        <p className="text-sm text-[var(--text-secondary)]">No preparation actions available.</p>
      ) : (
        <ul className="space-y-2">
          {tasks.map((task) => {
            const isDone = task.state === 'done'
            const StatusIcon = isDone ? Check : Circle
            const criterion = requirementsById.get(task.requirementId)?.criterion
            const skill = criterion?.kind === 'skill' ? criterion.skill : undefined
            const satisfyingEvidence = isDone && task.satisfiedByEvidenceId
              ? evidenceById.get(task.satisfiedByEvidenceId)
              : undefined

            return (
              <li key={task.id} data-requirement-id={task.requirementId} className={cardClass}>
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <h3 className="min-w-0 wrap-break-word text-sm font-semibold text-[var(--text-primary)]">{task.title}</h3>
                  <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium ${statusTones[task.state]}`}>
                    <StatusIcon aria-hidden="true" className="size-3.5 shrink-0" />
                    {isDone ? 'Done' : 'Open'}
                  </span>
                </div>
                <p className="wrap-break-word text-sm text-[var(--text-secondary)]">{task.doneCriteria}</p>
                {(task.why || task.hint) && (
                  <div className="space-y-1 rounded-lg bg-[var(--bg-subtle)] p-3 text-sm text-[var(--text-secondary)]">
                    <h4 className="font-medium text-[var(--text-primary)]">Curated guidance</h4>
                    {task.why && <p className="wrap-break-word">{task.why}</p>}
                    {task.hint && <p className="wrap-break-word">{task.hint}</p>}
                  </div>
                )}
                {satisfyingEvidence && (
                  <p className="wrap-break-word text-sm text-[var(--text-secondary)]">
                    Satisfying evidence: <span className="font-medium text-[var(--text-primary)]">{satisfyingEvidence.title}</span>
                  </p>
                )}
                {task.kind === 'complete_profile_field' ? (
                  <a href="/profile" className={actionClass}>Go to Profile</a>
                ) : !isDone && skill && (
                  <button
                    type="button"
                    onClick={() => onAddEvidence({ requirementId: task.requirementId, skill })}
                    className={actionClass}
                  >
                    <Plus aria-hidden="true" className="size-4 shrink-0" />
                    Add evidence
                  </button>
                )}
              </li>
            )
          })}
        </ul>
      )}
      {blockers.length > 0 && (
        <section aria-labelledby={blockersId} className="space-y-2">
          <h3 id={blockersId} className="text-sm font-semibold text-[var(--text-primary)]">Blocking criteria</h3>
          <ul className="space-y-2">
            {blockers.map((blocker) => (
              <li key={blocker.requirementId} data-requirement-id={blocker.requirementId} className={cardClass}>
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <h4 className="min-w-0 wrap-break-word text-sm font-semibold text-[var(--text-primary)]">
                    {requirementsById.get(blocker.requirementId)?.label ?? blocker.requirementId}
                  </h4>
                  <RequirementStatusBadge status={blocker.status} dimension={blocker.dimension} />
                </div>
                <p className="wrap-break-word text-sm text-[var(--text-secondary)]">{blocker.reason}</p>
              </li>
            ))}
          </ul>
        </section>
      )}
    </section>
  )
}
