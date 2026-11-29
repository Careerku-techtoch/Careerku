import { ExternalLink, Link2, Trash2, Unlink2 } from 'lucide-react'
import type { EvidenceItem } from '@/domain/types'
import { evidenceTypeLabels, getHttpEvidenceUrl } from './evidenceInput'

interface EvidenceListProps {
  evidence: readonly EvidenceItem[]
  onRemove: (id: string) => void
}

export function EvidenceList({ evidence, onRemove }: EvidenceListProps) {
  if (evidence.length === 0) {
    return <p className="text-sm text-[var(--text-secondary)]">No evidence added yet.</p>
  }

  const items = evidence.map((item) => ({ item, link: getHttpEvidenceUrl(item.url) }))

  return (
    <div className="space-y-2">
      {items.some(({ link }) => link !== undefined) && (
        <p className="text-xs text-[var(--text-secondary)]">Link badges reflect the format of user-provided URLs only.</p>
      )}
      <ul aria-label="Evidence" className="space-y-2">
        {items.map(({ item, link }) => (
          <li key={item.id} className="min-w-0 space-y-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-3 sm:p-4">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div className="min-w-0">
                <h3 className="wrap-break-word text-sm font-semibold text-[var(--text-primary)]">{item.title}</h3>
                <p className="text-xs text-[var(--text-secondary)]">{evidenceTypeLabels[item.type]}</p>
              </div>
              <button
                type="button"
                aria-label={`Remove ${item.title}`}
                onClick={() => onRemove(item.id)}
                className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium text-[var(--status-danger-text)] hover:bg-[var(--status-danger-soft)]"
              >
                <Trash2 aria-hidden="true" className="size-3.5" />
                Remove
              </button>
            </div>
            <p className="wrap-break-word whitespace-pre-wrap text-sm text-[var(--text-secondary)]">{item.description}</p>
            {item.skills.length > 0 && (
              <ul aria-label="Evidence skills" className="flex flex-wrap gap-1.5">
                {item.skills.map((skill, index) => (
                  <li key={`${index}-${skill}`} className="wrap-break-word rounded-full bg-[var(--bg-subtle)] px-2 py-0.5 text-xs text-[var(--text-secondary)]">
                    {skill}
                  </li>
                ))}
              </ul>
            )}
            <div className="flex flex-wrap items-center gap-2">
              {link ? (
                <>
                  <span className="inline-flex items-center gap-1 rounded-full bg-[var(--status-success-soft)] px-2 py-0.5 text-xs font-medium text-[var(--status-success-text)]">
                    <Link2 aria-hidden="true" className="size-3.5" />
                    Has public link
                  </span>
                  <a
                    href={link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-sm font-medium text-[var(--accent-brand)] underline underline-offset-2"
                  >
                    Open evidence link
                    <ExternalLink aria-hidden="true" className="size-3.5" />
                  </a>
                </>
              ) : (
                <span className="inline-flex items-center gap-1 rounded-full bg-[var(--bg-subtle)] px-2 py-0.5 text-xs font-medium text-[var(--text-secondary)]">
                  <Unlink2 aria-hidden="true" className="size-3.5" />
                  No link
                </span>
              )}
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}
