import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Info,
  LoaderCircle,
  Trash2,
  X,
} from 'lucide-react'
import { useId, useLayoutEffect, useRef, useState } from 'react'
import type { Dimension, Importance, Opportunity, RequirementItem, WorkMode } from '@/domain/types'
import {
  EXTRACTION_FIXTURES,
  ExtractionError,
  extractOpportunity,
  type ExtractionMode,
} from '@/services'
import { env } from '@/utils'
import {
  buildOpportunityDraft,
  createReviewDraft,
  updateRequirementDimension,
  type ExtractionReviewDraft,
  type ExtractPanelStep,
} from './extractionDraft'

export interface ExtractOpportunityPanelProps {
  isOpen: boolean
  onClose: () => void
  onSave: (opportunity: Omit<Opportunity, 'id'>) => void
  mode?: ExtractionMode
  initialStep?: ExtractPanelStep
  initialDraft?: ExtractionReviewDraft | null
  extractor?: typeof extractOpportunity
}

const inputClass =
  'w-full min-w-0 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-sheet)] px-3 py-2 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-brand)]'

const workModes: readonly (WorkMode | '')[] = ['', 'Remote', 'Hybrid', 'On-site', 'Online']
const dimensions: readonly { value: Dimension; label: string }[] = [
  { value: 'formal', label: 'Formal' },
  { value: 'competency', label: 'Competency' },
  { value: 'other', label: 'Other' },
]

export function ExtractOpportunityPanel({
  isOpen,
  onClose,
  onSave,
  mode = env.VITE_EXTRACTION_MODE,
  initialStep = 'input',
  initialDraft = null,
  extractor = extractOpportunity,
}: ExtractOpportunityPanelProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const closeButtonRef = useRef<HTMLButtonElement>(null)
  const titleId = useId()
  const postingTextId = useId()
  const sourceUrlId = useId()
  const editTitleId = useId()
  const editOrgId = useId()
  const editDeadlineId = useId()
  const editWorkModeId = useId()
  const editLocationId = useId()
  const reviewConfirmId = useId()

  const [step, setStep] = useState<ExtractPanelStep>(initialStep)
  const [postingText, setPostingText] = useState('')
  const [sourceUrl, setSourceUrl] = useState('')
  const [isExtracting, setIsExtracting] = useState(false)
  const [extractError, setExtractError] = useState<string | null>(null)
  const [reviewDraft, setReviewDraft] = useState<ExtractionReviewDraft | null>(initialDraft)
  const [reviewedConfirmed, setReviewedConfirmed] = useState(false)
  const [saveError, setSaveError] = useState<string | null>(null)

  useLayoutEffect(() => {
    const dialog = dialogRef.current
    if (!isOpen || !dialog) return

    const opener = document.activeElement
    dialog.showModal()
    closeButtonRef.current?.focus()

    return () => {
      dialog.close()
      if (opener instanceof HTMLElement && opener.isConnected) {
        opener.focus({ preventScroll: true })
      }
    }
  }, [isOpen])

  if (!isOpen) return null

  function handleResetAndClose() {
    setStep('input')
    setPostingText('')
    setSourceUrl('')
    setIsExtracting(false)
    setExtractError(null)
    setReviewDraft(null)
    setReviewedConfirmed(false)
    setSaveError(null)
    onClose()
  }

  async function handleExtract() {
    setExtractError(null)
    setSaveError(null)

    if (!postingText.trim()) {
      setExtractError('Paste the internship posting text before extracting requirements.')
      return
    }

    const trimmedUrl = sourceUrl.trim()
    if (trimmedUrl) {
      try {
        const parsedUrl = new URL(trimmedUrl)
        if (parsedUrl.protocol !== 'http:' && parsedUrl.protocol !== 'https:') {
          setExtractError('Source URL must start with http:// or https://.')
          return
        }
      } catch {
        setExtractError('Enter a valid HTTP or HTTPS source URL or leave it blank.')
        return
      }
    }

    setIsExtracting(true)
    try {
      const result = await extractor({ text: postingText, sourceUrl: trimmedUrl || undefined }, { mode })
      setReviewDraft(createReviewDraft(result))
      setReviewedConfirmed(false)
      setStep('review')
    } catch (error) {
      const message =
        error instanceof ExtractionError
          ? error.message
          : 'Extraction failed. Nothing was saved.'
      setExtractError(message)
    } finally {
      setIsExtracting(false)
    }
  }

  function updateRequirementItem(index: number, updater: (item: RequirementItem) => RequirementItem) {
    setReviewDraft((prev) => {
      if (!prev) return prev
      return {
        ...prev,
        requirementItems: prev.requirementItems.map((item, i) => (i === index ? updater(item) : item)),
      }
    })
  }

  function removeRequirementItem(index: number) {
    setReviewDraft((prev) => {
      if (!prev) return prev
      return {
        ...prev,
        requirementItems: prev.requirementItems.filter((_, i) => i !== index),
      }
    })
  }

  function handleSave() {
    if (!reviewDraft) return
    setSaveError(null)

    const result = buildOpportunityDraft(reviewDraft, reviewedConfirmed)
    if (!result.ok) {
      setSaveError(result.error)
      return
    }

    onSave(result.draft)
    handleResetAndClose()
  }

  const ungroundedCount =
    reviewDraft?.requirementItems.filter((item) => item.needsVerification).length ?? 0

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault()
        handleResetAndClose()
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) handleResetAndClose()
      }}
      className="fixed inset-y-0 right-0 left-auto m-0 h-dvh max-h-none w-full max-w-2xl overflow-hidden bg-[var(--bg-card)] text-[var(--text-primary)] shadow-2xl backdrop:bg-black/40 backdrop:backdrop-blur-[2px]"
    >
      <div className="flex h-full min-w-0 flex-col">
        <header className="flex items-start justify-between gap-4 border-b border-[var(--border-subtle)] px-4 py-5 sm:px-6">
          <div className="min-w-0">
            <h2 id={titleId} className="text-lg font-bold tracking-tight">
              Add Opportunity
            </h2>
            <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
              Paste a posting, review extracted requirements, then save to your list.
            </p>
          </div>
          <button
            ref={closeButtonRef}
            type="button"
            onClick={handleResetAndClose}
            aria-label="Close extraction panel"
            className="flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-full bg-[var(--bg-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-brand)]"
          >
            <X aria-hidden="true" className="size-4" />
          </button>
        </header>

        {/* 3-Step Indicator + Fixture Mode Notice */}
        <div className="space-y-3 border-b border-[var(--border-subtle)] bg-[var(--bg-sheet)] px-4 py-3 sm:px-6">
          <ol aria-label="Extraction steps" className="grid grid-cols-3 gap-2 text-xs font-semibold">
            {(
              [
                { id: 'input', label: '1. Input' },
                { id: 'review', label: '2. Review' },
                { id: 'save', label: '3. Save' },
              ] as const
            ).map((item) => {
              const active = step === item.id
              return (
                <li
                  key={item.id}
                  aria-current={active ? 'step' : undefined}
                  className={`rounded-xl px-3 py-1.5 text-center ${
                    active
                      ? 'bg-[var(--btn-primary-bg)] text-[var(--btn-primary-text)]'
                      : 'border border-[var(--border-subtle)] bg-[var(--bg-card)] text-[var(--text-secondary)]'
                  }`}
                >
                  {item.label}
                </li>
              )
            })}
          </ol>

          {mode === 'fixture' && (
            <div
              role="status"
              className="flex items-start gap-2 rounded-xl border border-[var(--status-warning-border)] bg-[var(--status-warning-soft)] px-3 py-2 text-xs font-medium text-[var(--status-warning-text)]"
            >
              <Info aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
              <span>FIXTURE MODE: this returns a pre-made result regardless of your input</span>
            </div>
          )}
        </div>

        {/* Body */}
        <div className="min-h-0 flex-1 space-y-5 overflow-y-auto px-4 py-5 sm:px-6">
          {step === 'input' && (
            <div className="space-y-4">
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label htmlFor={postingTextId} className="text-sm font-semibold">
                    Internship posting text
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setPostingText(EXTRACTION_FIXTURES[0].sampleText)
                      setExtractError(null)
                    }}
                    className="cursor-pointer text-xs font-semibold text-[var(--accent-brand)] hover:underline"
                  >
                    Fill sample posting
                  </button>
                </div>
                <textarea
                  id={postingTextId}
                  rows={10}
                  value={postingText}
                  onChange={(event) => {
                    setPostingText(event.currentTarget.value)
                    if (extractError) setExtractError(null)
                  }}
                  placeholder="Paste the full internship description, qualifications, GPA/semester rules, and deadline..."
                  className={inputClass}
                />
                <p className="text-xs text-[var(--text-secondary)]">
                  Only the posting text you submit is sent to the extraction service; your student
                  profile is not sent.
                </p>
              </div>

              <div className="space-y-1.5">
                <label htmlFor={sourceUrlId} className="text-sm font-semibold">
                  Source URL (optional)
                </label>
                <input
                  id={sourceUrlId}
                  type="url"
                  value={sourceUrl}
                  onChange={(event) => {
                    setSourceUrl(event.currentTarget.value)
                    if (extractError) setExtractError(null)
                  }}
                  placeholder="https://example.edu/internships/frontend"
                  className={inputClass}
                />
              </div>

              {extractError && (
                <div
                  role="alert"
                  className="flex items-start gap-2 rounded-xl border border-[var(--status-danger-border)] bg-[var(--status-danger-soft)] px-3.5 py-2.5 text-xs font-medium text-[var(--status-danger-text)]"
                >
                  <AlertTriangle aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
                  <span>{extractError}</span>
                </div>
              )}
            </div>
          )}

          {step === 'review' && reviewDraft && (
            <div className="space-y-5">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="space-y-1 sm:col-span-2">
                  <label htmlFor={editTitleId} className="text-xs font-semibold text-[var(--text-secondary)]">
                    Role title
                  </label>
                  <input
                    id={editTitleId}
                    type="text"
                    value={reviewDraft.title}
                    onChange={(event) =>
                      setReviewDraft((prev) => (prev ? { ...prev, title: event.currentTarget.value } : prev))
                    }
                    className={inputClass}
                  />
                </div>

                <div className="space-y-1">
                  <label htmlFor={editOrgId} className="text-xs font-semibold text-[var(--text-secondary)]">
                    Organization
                  </label>
                  <input
                    id={editOrgId}
                    type="text"
                    value={reviewDraft.organization}
                    onChange={(event) =>
                      setReviewDraft((prev) =>
                        prev ? { ...prev, organization: event.currentTarget.value } : prev,
                      )
                    }
                    className={inputClass}
                  />
                </div>

                <div className="space-y-1">
                  <label htmlFor={editDeadlineId} className="text-xs font-semibold text-[var(--text-secondary)]">
                    Deadline (YYYY-MM-DD, optional)
                  </label>
                  <input
                    id={editDeadlineId}
                    type="text"
                    value={reviewDraft.deadline}
                    placeholder="2026-12-31"
                    onChange={(event) =>
                      setReviewDraft((prev) =>
                        prev ? { ...prev, deadline: event.currentTarget.value } : prev,
                      )
                    }
                    className={inputClass}
                  />
                </div>

                <div className="space-y-1">
                  <label htmlFor={editWorkModeId} className="text-xs font-semibold text-[var(--text-secondary)]">
                    Work mode
                  </label>
                  <select
                    id={editWorkModeId}
                    value={reviewDraft.workMode}
                    onChange={(event) => {
                      const val = event.currentTarget.value as WorkMode | ''
                      setReviewDraft((prev) => (prev ? { ...prev, workMode: val } : prev))
                    }}
                    className={inputClass}
                  >
                    <option value="">Not specified</option>
                    {workModes
                      .filter((w): w is WorkMode => w !== '')
                      .map((w) => (
                        <option key={w} value={w}>
                          {w}
                        </option>
                      ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label htmlFor={editLocationId} className="text-xs font-semibold text-[var(--text-secondary)]">
                    Location
                  </label>
                  <input
                    id={editLocationId}
                    type="text"
                    value={reviewDraft.location}
                    onChange={(event) =>
                      setReviewDraft((prev) =>
                        prev ? { ...prev, location: event.currentTarget.value } : prev,
                      )
                    }
                    className={inputClass}
                  />
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-sm font-bold">
                    Extracted requirements ({reviewDraft.requirementItems.length})
                  </h3>
                  {ungroundedCount > 0 && (
                    <span className="inline-flex items-center gap-1 rounded-full border border-[var(--status-warning-border)] bg-[var(--status-warning-soft)] px-2.5 py-0.5 text-xs font-medium text-[var(--status-warning-text)]">
                      <AlertTriangle aria-hidden="true" className="size-3.5" />
                      {ungroundedCount} need verification
                    </span>
                  )}
                </div>

                {reviewDraft.requirementItems.length === 0 ? (
                  <p className="rounded-xl border border-dashed border-[var(--border-strong)] bg-[var(--bg-sheet)] p-4 text-xs text-[var(--text-secondary)]">
                    All extracted requirements were removed. Return to Input to re-extract or save
                    without structured requirements.
                  </p>
                ) : (
                  <ul className="space-y-2.5">
                    {reviewDraft.requirementItems.map((item, index) => (
                      <li
                        key={item.id}
                        className={`space-y-2.5 rounded-2xl border p-3.5 ${
                          item.needsVerification
                            ? 'border-[var(--status-warning-border)] bg-[var(--status-warning-soft)]/45'
                            : 'border-[var(--border-subtle)] bg-[var(--bg-sheet)]'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0 flex-1 space-y-2">
                            {item.needsVerification && (
                              <span className="inline-flex items-center gap-1 rounded-full border border-[var(--status-warning-border)] bg-[var(--status-warning-soft)] px-2 py-0.5 text-[11px] font-semibold text-[var(--status-warning-text)]">
                                <AlertTriangle aria-hidden="true" className="size-3" />
                                Needs verification
                              </span>
                            )}
                            <input
                              type="text"
                              aria-label={`Requirement label ${index + 1}`}
                              value={item.label}
                              onChange={(event) => {
                                const value = event.currentTarget.value
                                updateRequirementItem(index, (current) => ({ ...current, label: value }))
                              }}
                              className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] px-2.5 py-1.5 text-xs font-medium text-[var(--text-primary)]"
                            />
                          </div>

                          <button
                            type="button"
                            onClick={() => removeRequirementItem(index)}
                            aria-label={`Remove requirement ${item.label}`}
                            className="flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-full text-[var(--text-muted)] hover:bg-[var(--status-danger-soft)] hover:text-[var(--status-danger-text)]"
                          >
                            <Trash2 aria-hidden="true" className="size-3.5" />
                          </button>
                        </div>

                        <div className="grid grid-cols-2 gap-2">
                          <label className="space-y-1 text-[11px] font-medium text-[var(--text-secondary)]">
                            <span>Dimension</span>
                            <select
                              value={item.dimension}
                              onChange={(event) => {
                                const nextDim = event.currentTarget.value as Dimension
                                updateRequirementItem(index, (current) =>
                                  updateRequirementDimension(current, nextDim),
                                )
                              }}
                              className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] px-2 py-1 text-xs text-[var(--text-primary)]"
                            >
                              {dimensions.map((d) => (
                                <option key={d.value} value={d.value}>
                                  {d.label}
                                </option>
                              ))}
                            </select>
                          </label>

                          <label className="space-y-1 text-[11px] font-medium text-[var(--text-secondary)]">
                            <span>Importance</span>
                            <select
                              value={item.importance}
                              onChange={(event) => {
                                const nextImp = event.currentTarget.value as Importance
                                updateRequirementItem(index, (current) => ({
                                  ...current,
                                  importance: nextImp,
                                }))
                              }}
                              className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] px-2 py-1 text-xs text-[var(--text-primary)]"
                            >
                              <option value="required">Required</option>
                              <option value="preferred">Preferred</option>
                            </select>
                          </label>
                        </div>

                        {item.sourceText ? (
                          <blockquote className="border-l-2 border-[var(--border-strong)] pl-2.5 text-xs italic text-[var(--text-secondary)]">
                            &ldquo;{item.sourceText}&rdquo;
                          </blockquote>
                        ) : (
                          <p className="text-xs italic text-[var(--text-muted)]">
                            No source quote provided — review against the original posting.
                          </p>
                        )}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          )}

          {step === 'save' && reviewDraft && (
            <div className="space-y-4">
              <div className="careerku-subtle space-y-2 rounded-2xl p-4 text-xs">
                <p className="text-sm font-bold text-[var(--text-primary)]">{reviewDraft.title}</p>
                <p className="text-[var(--text-secondary)]">
                  {reviewDraft.organization}
                  {reviewDraft.deadline ? ` • Deadline ${reviewDraft.deadline}` : ' • No deadline listed'}
                </p>
                <p className="text-[var(--text-secondary)]">
                  Origin:{' '}
                  <strong className="text-[var(--text-primary)]">
                    {reviewDraft.origin === 'fixture' ? 'Fixture result' : 'Extracted'}
                  </strong>{' '}
                  • {reviewDraft.requirementItems.length} requirement(s)
                </p>
                {ungroundedCount > 0 && (
                  <p className="font-medium text-[var(--status-warning-text)]">
                    {ungroundedCount} requirement(s) are still marked &ldquo;Needs verification&rdquo;.
                  </p>
                )}
              </div>

              <label
                htmlFor={reviewConfirmId}
                className="flex cursor-pointer items-start gap-2.5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-sheet)] p-4 text-sm"
              >
                <input
                  id={reviewConfirmId}
                  type="checkbox"
                  checked={reviewedConfirmed}
                  onChange={(event) => {
                    setReviewedConfirmed(event.currentTarget.checked)
                    if (saveError) setSaveError(null)
                  }}
                  className="mt-0.5 size-4 shrink-0 cursor-pointer accent-[var(--accent-brand)]"
                />
                <span className="font-medium text-[var(--text-primary)]">
                  I reviewed these requirements
                </span>
              </label>

              {saveError && (
                <div
                  role="alert"
                  className="flex items-start gap-2 rounded-xl border border-[var(--status-danger-border)] bg-[var(--status-danger-soft)] px-3.5 py-2.5 text-xs font-medium text-[var(--status-danger-text)]"
                >
                  <AlertTriangle aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
                  <span>{saveError}</span>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer Controls */}
        <footer className="flex flex-wrap items-center justify-between gap-2.5 border-t border-[var(--border-subtle)] bg-[var(--bg-sheet)] px-4 py-4 sm:px-6">
          {step === 'input' && (
            <>
              <button
                type="button"
                onClick={handleResetAndClose}
                className="careerku-btn-secondary cursor-pointer rounded-full px-4 py-2 text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isExtracting}
                onClick={() => void handleExtract()}
                className="careerku-btn-primary inline-flex cursor-pointer items-center gap-1.5 rounded-full px-5 py-2 text-xs font-semibold disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isExtracting ? (
                  <>
                    <LoaderCircle aria-hidden="true" className="size-3.5 animate-spin" />
                    <span>Extracting...</span>
                  </>
                ) : (
                  <>
                    <span>Extract requirements</span>
                    <ArrowRight aria-hidden="true" className="size-3.5" />
                  </>
                )}
              </button>
            </>
          )}

          {step === 'review' && (
            <>
              <button
                type="button"
                onClick={() => setStep('input')}
                className="careerku-btn-secondary inline-flex cursor-pointer items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold"
              >
                <ArrowLeft aria-hidden="true" className="size-3.5" />
                <span>Back to input</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setSaveError(null)
                  setStep('save')
                }}
                className="careerku-btn-primary inline-flex cursor-pointer items-center gap-1.5 rounded-full px-5 py-2 text-xs font-semibold"
              >
                <span>Continue to save</span>
                <ArrowRight aria-hidden="true" className="size-3.5" />
              </button>
            </>
          )}

          {step === 'save' && (
            <>
              <button
                type="button"
                onClick={() => setStep('review')}
                className="careerku-btn-secondary inline-flex cursor-pointer items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold"
              >
                <ArrowLeft aria-hidden="true" className="size-3.5" />
                <span>Back to review</span>
              </button>
              <button
                type="button"
                onClick={handleSave}
                disabled={!reviewedConfirmed}
                className="careerku-btn-primary inline-flex cursor-pointer items-center gap-1.5 rounded-full px-5 py-2 text-xs font-semibold disabled:cursor-not-allowed disabled:opacity-50"
              >
                <CheckCircle2 aria-hidden="true" className="size-3.5" />
                <span>Save opportunity</span>
              </button>
            </>
          )}
        </footer>
      </div>
    </dialog>
  )
}
