import { ArrowDown, ArrowRight, ArrowUp, RefreshCw } from 'lucide-react'
import { useId } from 'react'
import { diffEntries } from '@/domain/snapshots'
import type { AssessmentSnapshot, RequirementItem, SnapshotEntry } from '@/domain/types'
import { RequirementStatusBadge } from './RequirementStatusBadge'

interface ReassessmentPanelProps {
  opportunityId: string
  requirements: readonly RequirementItem[]
  snapshots: readonly AssessmentSnapshot[]
  baselineSnapshotId?: string
  onReassess: (opportunityId: string) => void
}

const directions = {
  improved: { label: 'Improved', icon: ArrowUp, color: 'text-[var(--status-success-text)]' },
  regressed: { label: 'Regressed', icon: ArrowDown, color: 'text-[var(--status-danger-text)]' },
  changed: { label: 'Changed', icon: ArrowRight, color: 'text-[var(--text-secondary)]' },
}

const dateFormat = new Intl.DateTimeFormat('en', { dateStyle: 'medium', timeStyle: 'short' })

function SnapshotTime({ at }: { at: string }) {
  const date = new Date(at)
  if (Number.isNaN(date.getTime())) return <span>Time unavailable</span>
  return <time dateTime={date.toISOString()}>{dateFormat.format(date)}</time>
}

function countClosedGaps(
  reference: SnapshotEntry[],
  current: SnapshotEntry[],
  requirementsById: ReadonlyMap<string, RequirementItem>,
) {
  const currentById = new Map(current.map(({ requirementId, status }) => [requirementId, status]))
  let total = 0
  let closed = 0

  for (const { requirementId, status } of reference) {
    const dimension = requirementsById.get(requirementId)?.dimension
    const isCompetencyGap = dimension === 'competency' &&
      (status === 'not_stated' || status === 'evidence_needed' || status === 'partial')
    const isFormalGap = dimension === 'formal' && status === 'unable_to_assess'
    if (!isCompetencyGap && !isFormalGap) continue

    const currentStatus = currentById.get(requirementId)
    total++
    if (currentStatus === (isCompetencyGap ? 'supported' : 'meets')) closed++
  }

  return { total, closed }
}

export function ReassessmentPanel({
  opportunityId,
  requirements,
  snapshots,
  baselineSnapshotId,
  onReassess,
}: ReassessmentPanelProps) {
  const titleId = useId()
  const requirementsById = new Map(requirements.map((item) => [item.id, item]))
  const history = snapshots.filter((snapshot) => snapshot.opportunityId === opportunityId)
  const baselineIndex = history.findIndex(({ id, label }) => id === baselineSnapshotId && label === 'baseline')
  const latestIndex = history.findLastIndex(({ label }) => label === 'reassessment')
  // The store appends snapshots in capture order, even when timestamps are identical.
  const latest = latestIndex > baselineIndex ? history[latestIndex] : undefined
  const baseline = history[baselineIndex]
  const reference = latest && (baseline ?? history[latestIndex - 1])
  const comparisonLabel = baseline ? 'baseline' : 'previous snapshot'
  const changes = latest && reference ? diffEntries(reference.entries, latest.entries) : []
  const gaps = latest && reference && countClosedGaps(reference.entries, latest.entries, requirementsById)

  return (
    <section aria-labelledby={titleId} className="min-w-0 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id={titleId} className="text-base font-semibold text-[var(--text-primary)]">Reassessment</h2>
        <button
          type="button"
          onClick={() => onReassess(opportunityId)}
          className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] px-3 py-2 text-sm font-medium text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-brand)]"
        >
          <RefreshCw aria-hidden="true" className="size-4 shrink-0" />
          Reassess
        </button>
      </div>

      <div role="status" className="space-y-1 text-sm text-[var(--text-secondary)]">
        {reference && gaps ? (
          <>
            <p>Compared with the {comparisonLabel} from <SnapshotTime at={reference.at} />.</p>
            <p className="font-medium text-[var(--text-primary)]">
              {gaps.total > 0
                ? `${gaps.closed} of ${gaps.total} gaps closed since ${comparisonLabel}`
                : `No preparation gaps in the ${comparisonLabel}.`}
            </p>
            {changes.length === 0 && <p>No requirement status changes since the {comparisonLabel}.</p>}
          </>
        ) : (
          <p>
            {latest
              ? 'Reassessment captured. There is no earlier snapshot to compare.'
              : 'Reassess to capture the current requirement statuses.'}
          </p>
        )}
      </div>

      {changes.length > 0 && (
        <div className="space-y-2">
          <h3 className="text-sm font-semibold text-[var(--text-primary)]">Requirement changes</h3>
          <ul className="space-y-2">
            {changes.map(({ requirementId, from, to, direction }) => {
              const requirement = requirementsById.get(requirementId)
              const { label, icon: DirectionIcon, color } = directions[direction]

              return (
                <li key={requirementId} data-requirement-id={requirementId} className="min-w-0 space-y-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-3 sm:p-4">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <h4 className="min-w-0 wrap-break-word text-sm font-semibold text-[var(--text-primary)]">
                      {requirement?.label ?? requirementId}
                    </h4>
                    <span className={`inline-flex items-center gap-1 text-xs font-medium ${color}`}>
                      <DirectionIcon aria-hidden="true" className="size-3.5 shrink-0" />
                      {label}
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="sr-only">From</span>
                    <RequirementStatusBadge status={from} dimension={requirement?.dimension} />
                    <span aria-hidden="true" className="text-[var(--text-secondary)]">→</span>
                    <span className="sr-only">to</span>
                    <RequirementStatusBadge status={to} dimension={requirement?.dimension} />
                  </div>
                </li>
              )
            })}
          </ul>
        </div>
      )}

      <div className="space-y-2">
        <h3 className="text-sm font-semibold text-[var(--text-primary)]">Snapshot history</h3>
        {history.length === 0 ? (
          <p className="text-sm text-[var(--text-secondary)]">No snapshots for this opportunity yet.</p>
        ) : (
          <ol className="space-y-1 text-sm text-[var(--text-secondary)]">
            {history.toReversed().map(({ id, label, at }) => (
              <li key={id} className="flex flex-wrap items-baseline gap-x-2">
                <span className="font-medium text-[var(--text-primary)]">
                  {label === 'baseline' ? 'Baseline' : 'Reassessment'}
                </span>
                <SnapshotTime at={at} />
              </li>
            ))}
          </ol>
        )}
      </div>
    </section>
  )
}
