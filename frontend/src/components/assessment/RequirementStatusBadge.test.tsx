import { Check, CircleHelp, CircleMinus, FileSearch, Link2, Minus, X } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import type { RequirementStatus } from '@/domain/types'
import { RequirementStatusBadge } from './RequirementStatusBadge'

describe('RequirementStatusBadge', () => {
  it.each<[RequirementStatus, string, LucideIcon, string]>([
    ['meets', 'Meets requirement', Check, '--status-success-text'],
    ['does_not_meet', 'Does not meet requirement', X, '--status-danger-text'],
    ['unable_to_assess', 'Unable to assess', CircleHelp, '--text-secondary'],
    ['supported', 'Supported by evidence', Link2, '--status-success-text'],
    ['partial', 'Partially supported', CircleMinus, '--status-warning-text'],
    ['evidence_needed', 'Evidence needed', FileSearch, '--status-warning-text'],
    ['not_stated', 'Not stated yet', Minus, '--text-secondary'],
  ])('renders %s with the expected label, decorative icon, and theme color', (status, label, Icon, textToken) => {
    const markup = renderToStaticMarkup(<RequirementStatusBadge status={status} />)
    const icon = renderToStaticMarkup(<Icon aria-hidden="true" className="size-3.5 shrink-0" />)

    expect(markup).toContain(`>${label}</span>`)
    expect(markup).toContain(icon)
    expect(markup).toContain(`text-[var(${textToken})]`)
  })
})
