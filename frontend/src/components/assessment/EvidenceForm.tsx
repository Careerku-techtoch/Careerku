import { X } from 'lucide-react'
import { useId, useState } from 'react'
import type { FormEvent, KeyboardEvent } from 'react'
import { z } from 'zod'
import { addEvidenceSkill, evidenceDraftSchema, evidenceTypeLabels, evidenceTypes } from './evidenceInput'
import type { EvidenceDraft } from './evidenceInput'

interface EvidenceFormProps {
  prefillSkill?: string
  onSubmit: (draft: EvidenceDraft) => void
}

type EvidenceFormValues = EvidenceDraft & { url: string }
type FieldErrors = Partial<Record<keyof EvidenceDraft, string[]>>
type TextField = 'title' | 'description' | 'url'

const inputClass = 'w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] px-3 py-2 text-sm text-[var(--text-primary)] focus-visible:outline-2 focus-visible:outline-[var(--accent-brand)] aria-invalid:border-[var(--status-danger)]'
const labelClass = 'block text-sm font-medium text-[var(--text-primary)]'

function initialValues(prefillSkill?: string): EvidenceFormValues {
  return { type: 'project', title: '', description: '', url: '', skills: addEvidenceSkill([], prefillSkill ?? '') }
}

function FieldError({ id, message }: { id: string; message?: string }) {
  return message ? <p id={id} role="alert" className="text-sm text-[var(--status-danger-text)]">{message}</p> : null
}

export function EvidenceForm({ prefillSkill, onSubmit }: EvidenceFormProps) {
  const formId = useId()
  const [draft, setDraft] = useState(() => initialValues(prefillSkill))
  const [pendingSkill, setPendingSkill] = useState('')
  const [errors, setErrors] = useState<FieldErrors>({})

  const fieldId = (field: keyof EvidenceDraft) => `${formId}-${field}`
  const errorId = (field: keyof EvidenceDraft) => `${fieldId(field)}-error`
  const courseworkNoteId = `${formId}-coursework-note`

  function clearError(field: keyof EvidenceDraft) {
    setErrors((previous) => previous[field] ? { ...previous, [field]: undefined } : previous)
  }

  function updateText(field: TextField, value: string) {
    setDraft((previous) => ({ ...previous, [field]: value }))
    clearError(field)
  }

  function updateType(value: string) {
    const type = evidenceTypes.find((option) => option === value)
    if (!type) return

    setDraft((previous) => ({ ...previous, type }))
    clearError('type')
  }

  function addSkill() {
    setDraft((previous) => ({ ...previous, skills: addEvidenceSkill(previous.skills, pendingSkill) }))
    setPendingSkill('')
  }

  function handleSkillKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === 'Enter' && !event.nativeEvent.isComposing) {
      event.preventDefault()
      addSkill()
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const result = evidenceDraftSchema.safeParse({ ...draft, skills: addEvidenceSkill(draft.skills, pendingSkill) })
    if (!result.success) {
      setErrors(z.flattenError(result.error).fieldErrors)
      return
    }

    onSubmit(result.data)
    setDraft(initialValues(prefillSkill))
    setPendingSkill('')
    setErrors({})
  }

  function describeField(field: keyof EvidenceDraft): string | undefined {
    const descriptions = []
    if (field === 'type' && draft.type === 'coursework') descriptions.push(courseworkNoteId)
    if (errors[field]) descriptions.push(errorId(field))
    return descriptions.join(' ') || undefined
  }

  return (
    <form noValidate onSubmit={handleSubmit} className="space-y-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label htmlFor={fieldId('type')} className={labelClass}>Evidence type</label>
          <select
            id={fieldId('type')}
            name="type"
            value={draft.type}
            onChange={(event) => updateType(event.currentTarget.value)}
            aria-invalid={Boolean(errors.type)}
            aria-describedby={describeField('type')}
            className={inputClass}
          >
            {evidenceTypes.map((type) => <option key={type} value={type}>{evidenceTypeLabels[type]}</option>)}
          </select>
          {draft.type === 'coursework' && (
            <p id={courseworkNoteId} className="text-sm text-[var(--text-secondary)]">
              Coursework alone counts as partial support
            </p>
          )}
          <FieldError id={errorId('type')} message={errors.type?.[0]} />
        </div>
        <div className="space-y-1.5">
          <label htmlFor={fieldId('title')} className={labelClass}>Title</label>
          <input
            id={fieldId('title')}
            name="title"
            required
            value={draft.title}
            onChange={(event) => updateText('title', event.currentTarget.value)}
            aria-invalid={Boolean(errors.title)}
            aria-describedby={describeField('title')}
            className={inputClass}
          />
          <FieldError id={errorId('title')} message={errors.title?.[0]} />
        </div>
      </div>
      <div className="space-y-1.5">
        <label htmlFor={fieldId('description')} className={labelClass}>Description</label>
        <textarea
          id={fieldId('description')}
          name="description"
          required
          rows={3}
          value={draft.description}
          onChange={(event) => updateText('description', event.currentTarget.value)}
          aria-invalid={Boolean(errors.description)}
          aria-describedby={describeField('description')}
          className={inputClass}
        />
        <FieldError id={errorId('description')} message={errors.description?.[0]} />
      </div>
      <div className="space-y-1.5">
        <label htmlFor={fieldId('url')} className={labelClass}>URL (optional)</label>
        <input
          id={fieldId('url')}
          name="url"
          type="url"
          value={draft.url}
          onChange={(event) => updateText('url', event.currentTarget.value)}
          aria-invalid={Boolean(errors.url)}
          aria-describedby={describeField('url')}
          className={inputClass}
        />
        <FieldError id={errorId('url')} message={errors.url?.[0]} />
      </div>
      <div className="space-y-1.5">
        <label htmlFor={fieldId('skills')} className={labelClass}>Skills</label>
        <div className="flex items-center gap-2">
          <input
            id={fieldId('skills')}
            name="skills"
            value={pendingSkill}
            onChange={(event) => setPendingSkill(event.currentTarget.value)}
            onKeyDown={handleSkillKeyDown}
            aria-invalid={Boolean(errors.skills)}
            aria-describedby={describeField('skills')}
            className={`min-w-0 ${inputClass}`}
          />
          <button
            type="button"
            onClick={addSkill}
            disabled={!pendingSkill.trim()}
            className="shrink-0 rounded-lg border border-[var(--border-subtle)] px-3 py-2 text-sm font-medium text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] disabled:opacity-50"
          >
            Add skill
          </button>
        </div>
        <FieldError id={errorId('skills')} message={errors.skills?.[0]} />
        {draft.skills.length > 0 && (
          <ul aria-label="Added skills" className="flex flex-wrap gap-1.5">
            {draft.skills.map((skill) => (
              <li key={skill} className="inline-flex min-w-0 items-center gap-1 rounded-full bg-[var(--bg-subtle)] px-2 py-1 text-xs text-[var(--text-primary)]">
                <span className="wrap-break-word">{skill}</span>
                <button
                  type="button"
                  aria-label={`Remove skill ${skill}`}
                  onClick={() => setDraft((previous) => ({ ...previous, skills: previous.skills.filter((item) => item !== skill) }))}
                  className="shrink-0 rounded-full p-0.5 hover:bg-[var(--bg-subtle-hover)]"
                >
                  <X aria-hidden="true" className="size-3" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
      <button type="submit" className="rounded-lg bg-[var(--btn-primary-bg)] px-4 py-2 text-sm font-semibold text-[var(--btn-primary-text)] hover:bg-[var(--btn-primary-hover)]">
        Add evidence
      </button>
    </form>
  )
}
