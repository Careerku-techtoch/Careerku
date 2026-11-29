import { Check, CircleHelp, CircleMinus, FileSearch, Link2, Minus, X } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import type { Dimension, RequirementStatus } from '@/domain/types'

const toneClasses = {
  success: 'border-[var(--status-success-border)] bg-[var(--status-success-soft)] text-[var(--status-success-text)]',
  warning: 'border-[var(--status-warning-border)] bg-[var(--status-warning-soft)] text-[var(--status-warning-text)]',
  danger: 'border-[var(--status-danger-border)] bg-[var(--status-danger-soft)] text-[var(--status-danger-text)]',
  neutral: 'border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--text-secondary)]',
}

const statuses = {
  meets: { label: 'Meets requirement', icon: Check, tone: 'success' },
  does_not_meet: { label: 'Does not meet requirement', icon: X, tone: 'danger' },
  unable_to_assess: { label: 'Unable to assess', icon: CircleHelp, tone: 'neutral' },
  supported: { label: 'Supported by evidence', icon: Link2, tone: 'success' },
  partial: { label: 'Partially supported', icon: CircleMinus, tone: 'warning' },
  evidence_needed: { label: 'Evidence needed', icon: FileSearch, tone: 'warning' },
  not_stated: { label: 'Not stated yet', icon: Minus, tone: 'neutral' },
} satisfies Record<RequirementStatus, { label: string; icon: LucideIcon; tone: keyof typeof toneClasses }>

export function RequirementStatusBadge({ status, dimension }: { status: RequirementStatus; dimension?: Dimension }) {
  const { icon: StatusIcon, label, tone } = statuses[status]
  const statusLabel = status === 'unable_to_assess' && dimension === 'other' ? 'Review manually' : label

  return (
    <span className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-semibold ${toneClasses[tone]}`}>
      <StatusIcon aria-hidden="true" className="size-3.5 shrink-0" />
      {statusLabel}
    </span>
  )
}
