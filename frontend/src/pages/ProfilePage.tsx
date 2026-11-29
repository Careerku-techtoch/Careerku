import { useLayoutEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import gsap from 'gsap'
import { Briefcase, CheckCircle2, GraduationCap, Plus, Sparkles, X } from 'lucide-react'
import { EvidenceForm } from '@/components/assessment/EvidenceForm'
import { EvidenceList } from '@/components/assessment/EvidenceList'
import { skillsMatch } from '@/domain/skills'
import type { StudentProfile } from '@/domain/types'
import { useCareerku } from '@/hooks'
import { SUGGESTED_SKILLS } from '@/services/sampleData'

const panelClass = 'careerku-sheet min-w-0 space-y-4 rounded-3xl p-5 sm:p-6'
const innerCardClass = 'careerku-card rounded-2xl p-4 sm:p-5'
const headingClass = 'text-base font-bold text-[var(--text-primary)]'
const messageClass = 'text-sm text-[var(--text-secondary)]'
const labelClass = 'mb-1.5 block text-xs font-semibold text-[var(--text-secondary)]'
const focusClass = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-brand)]'
const inputClass = `w-full min-w-0 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-sheet)] px-3.5 py-2.5 text-xs font-medium text-[var(--text-primary)] focus:border-[var(--border-strong)] aria-invalid:border-[var(--status-danger)] ${focusClass}`
const buttonClass = `cursor-pointer rounded-full px-4 py-2 text-sm font-semibold ${focusClass}`

const dataActions = {
  restore: {
    title: 'Restore the sample profile?',
    description: 'This replaces your current profile and clears custom opportunities, preparation plans, and assessment snapshots.',
    button: 'Restore sample',
  },
  delete: {
    title: 'Delete all Careerku data saved in this browser?',
    description: 'This includes your profile and evidence, custom opportunities, preparation plans, snapshots, and settings.',
    button: 'Delete all my data',
  },
}

type AcademicProfile = Pick<StudentProfile, 'name' | 'email' | 'university' | 'major' | 'gpa' | 'semester'>
type AcademicErrors = Partial<Record<'gpa' | 'semester', string>>

function createAcademicDraft({ name, email, university, major, gpa, semester }: AcademicProfile) {
  return { name, email, university, major, gpa: gpa?.toString() ?? '', semester: semester?.toString() ?? '' }
}

const identityFields = [
  { field: 'name', label: 'Full name', type: 'text', autoComplete: 'name' },
  { field: 'email', label: 'University or personal email', type: 'email', autoComplete: 'email' },
  { field: 'university', label: 'University', type: 'text', autoComplete: 'organization' },
  { field: 'major', label: 'Major or study program', type: 'text', autoComplete: 'off' },
] as const

function AcademicProfileForm({ profile, onSave }: { profile: StudentProfile; onSave: (profile: AcademicProfile) => void }) {
  const [draft, setDraft] = useState(() => createAcademicDraft(profile))
  const [errors, setErrors] = useState<AcademicErrors>({})

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const gpaText = draft.gpa.trim()
    const semesterText = draft.semester.trim()
    const gpa = gpaText === '' ? null : Number(gpaText)
    const semester = semesterText === '' ? null : Number(semesterText)
    const nextErrors: AcademicErrors = {}

    if (gpa !== null && (!/^([0-9]+(\.[0-9]*)?|\.[0-9]+)$/.test(gpaText) || gpa < 0 || gpa > 4)) {
      nextErrors.gpa = 'Enter a GPA from 0 to 4, or leave it blank.'
    }
    if (semester !== null && (!/^[0-9]+$/.test(semesterText) || semester < 1 || semester > 14)) {
      nextErrors.semester = 'Enter a whole semester number from 1 to 14, or leave it blank.'
    }
    setErrors(nextErrors)
    if (nextErrors.gpa || nextErrors.semester) return

    const nextProfile = {
      name: draft.name.trim(),
      email: draft.email.trim(),
      university: draft.university.trim(),
      major: draft.major.trim(),
      gpa,
      semester,
    }
    onSave(nextProfile)
    setDraft(createAcademicDraft(nextProfile))
  }

  return (
    <section aria-labelledby="academic-profile-heading" data-anim="profile-card" className={panelClass}>
      <div className="flex items-center gap-2.5">
        <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-[var(--accent-indigo-soft)] text-[var(--accent-indigo)]">
          <GraduationCap aria-hidden="true" className="size-4.5" />
        </span>
        <div>
          <h2 id="academic-profile-heading" className={headingClass}>Academic profile</h2>
          <p className={messageClass}>Used to check formal eligibility (GPA, semester, major).</p>
        </div>
      </div>
      <form onSubmit={handleSubmit} className={`${innerCardClass} grid grid-cols-1 gap-4 sm:grid-cols-2`}>
        {identityFields.map(({ field, label, type, autoComplete }) => (
          <div key={field} className="space-y-1.5">
            <label htmlFor={`profile-${field}`} className={labelClass}>{label}</label>
            <input
              id={`profile-${field}`}
              name={field}
              type={type}
              autoComplete={autoComplete}
              value={draft[field]}
              onChange={(event) => setDraft({ ...draft, [field]: event.currentTarget.value })}
              className={inputClass}
            />
          </div>
        ))}
        {([
          { field: 'semester', label: 'Active semester (optional)', inputMode: 'numeric' },
          { field: 'gpa', label: 'GPA (optional)', inputMode: 'decimal' },
        ] as const).map(({ field, label, inputMode }) => {
          const error = errors[field]
          const errorId = `profile-${field}-error`

          return (
            <div key={field} className="space-y-1.5">
              <label htmlFor={`profile-${field}`} className={labelClass}>{label}</label>
              <input
                id={`profile-${field}`}
                name={field}
                type="text"
                inputMode={inputMode}
                value={draft[field]}
                aria-invalid={Boolean(error)}
                aria-describedby={error ? errorId : undefined}
                onChange={(event) => {
                  setDraft({ ...draft, [field]: event.currentTarget.value })
                  setErrors({ ...errors, [field]: undefined })
                }}
                className={inputClass}
              />
              {error && <p id={errorId} role="alert" className="text-sm text-[var(--status-danger-text)]">{error}</p>}
            </div>
          )
        })}
        <div className="flex justify-end sm:col-span-2">
          <button type="submit" className="careerku-btn-primary inline-flex cursor-pointer items-center gap-1.5 rounded-full px-5 py-2.5 text-xs font-semibold"><CheckCircle2 aria-hidden="true" className="size-4" /> <span>Save profile</span></button>
        </div>
      </form>
    </section>
  )
}

function ClaimedSkills({
  skills,
  onAdd,
  onRemove,
}: { skills: readonly string[]; onAdd: (skill: string) => void; onRemove: (skill: string) => void }) {
  const [draft, setDraft] = useState('')
  const suggestions = SUGGESTED_SKILLS.filter((skill) => !skills.some((claim) => skillsMatch(skill, claim)))

  function addClaim(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const skill = draft.trim()
    if (!skill) return

    onAdd(skill)
    setDraft('')
  }

  return (
    <section aria-labelledby="claimed-skills-heading" data-anim="profile-card" className={panelClass}>
      <div className="flex items-center gap-2.5">
        <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-[var(--status-success-soft)] text-[var(--status-success-text)]">
          <Sparkles aria-hidden="true" className="size-4.5" />
        </span>
        <div>
          <h2 id="claimed-skills-heading" className={headingClass}>Claimed skills (self-declared)</h2>
          <p className={messageClass}>Add supporting evidence for the skills you want to demonstrate.</p>
        </div>
      </div>
      <div className={`${innerCardClass} space-y-4`}>
        <form onSubmit={addClaim} className="space-y-1.5">
          <label htmlFor="profile-claimed-skill" className="sr-only">Skill name</label>
          <div className="flex gap-2">
            <input
              id="profile-claimed-skill"
              type="text"
              value={draft}
              onChange={(event) => setDraft(event.currentTarget.value)}
              placeholder="Add a skill (e.g., Python, Docker, Figma)..."
              className="min-w-0 flex-1 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-sheet)] px-4 py-2 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--border-strong)]"
            />
            <button type="submit" disabled={!draft.trim()} className={`careerku-btn-primary inline-flex shrink-0 items-center gap-1 rounded-full px-4 py-2 text-xs font-semibold disabled:opacity-50 ${buttonClass}`}>
              <Plus aria-hidden="true" className="size-3.5" /> Add claim
            </button>
          </div>
        </form>

        {skills.length > 0 ? (
          <ul aria-label="Claimed skills" className="flex flex-wrap gap-2">
            {skills.map((skill) => (
              <li key={skill} className="inline-flex min-w-0 items-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-subtle)] py-1 pl-3 pr-2 text-xs font-semibold text-[var(--text-primary)]">
                <span className="wrap-break-word">{skill}</span>
                <button
                  type="button"
                  aria-label={`Remove claimed skill ${skill}`}
                  onClick={() => onRemove(skill)}
                  className={`flex size-4.5 shrink-0 cursor-pointer items-center justify-center rounded-full text-[var(--text-muted)] hover:bg-[var(--bg-card)] hover:text-[var(--status-danger-text)] ${focusClass}`}
                >
                  <X aria-hidden="true" className="size-3.5" />
                </button>
              </li>
            ))}
          </ul>
        ) : <p className={messageClass}>No skills claimed yet.</p>}

        {suggestions.length > 0 && (
          <div className="border-t border-[var(--border-subtle)] pt-3">
            <h3 className="mb-2 text-[11px] font-semibold text-[var(--text-muted)]">Suggested skills</h3>
            <div className="flex flex-wrap gap-1.5">
              {suggestions.map((skill) => (
                <button
                  key={skill}
                  type="button"
                  onClick={() => onAdd(skill)}
                  className={`inline-flex cursor-pointer items-center gap-1 rounded-full border border-dashed border-[var(--border-strong)] px-2.5 py-1 text-[11px] font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)] ${focusClass}`}
                >
                  <Plus aria-hidden="true" className="size-3.5" /> {skill}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  )
}

export function ProfilePage() {
  const {
    profile, updateProfile, addClaimedSkill, removeClaimedSkill, addEvidence, removeEvidence,
    clearProfile, resetToSample, deleteAllLocalData,
  } = useCareerku()
  const [editorVersion, setEditorVersion] = useState(0)
  const [deletionRequested, setDeletionRequested] = useState(false)
  const [dataAction, setDataAction] = useState<keyof typeof dataActions | null>(null)
  const pageRef = useRef<HTMLElement>(null)
  const dialogRef = useRef<HTMLDialogElement>(null)
  const cancelButtonRef = useRef<HTMLButtonElement>(null)
  const confirmation = dataAction ? dataActions[dataAction] : null

  useLayoutEffect(() => {
    const mm = gsap.matchMedia()
    mm.add(
      '(prefers-reduced-motion: no-preference)',
      () => {
        const tl = gsap.timeline({ defaults: { ease: 'power3.out' } })
        tl.from('[data-anim="profile-card"]', {
          y: 20,
          opacity: 0,
          duration: 0.5,
          stagger: 0.07,
          clearProps: 'transform',
        }).from(
          '[data-anim="impact-tile"]',
          {
            y: 12,
            opacity: 0,
            duration: 0.42,
            stagger: 0.055,
            ease: 'power2.out',
            clearProps: 'transform',
          },
          '-=0.3',
        )
      },
      pageRef,
    )
    return () => mm.revert()
  }, [])

  useLayoutEffect(() => {
    const dialog = dialogRef.current
    if (!dataAction || !dialog) return

    const opener = document.activeElement
    dialog.showModal()
    cancelButtonRef.current?.focus()
    return () => {
      dialog.close()
      if (opener instanceof HTMLElement && opener.isConnected) opener.focus({ preventScroll: true })
    }
  }, [dataAction])

  function resetEditors(showDeletionNotice = false) {
    setEditorVersion((version) => version + 1)
    setDeletionRequested(showDeletionNotice)
  }

  function startOwnProfile() {
    clearProfile()
    resetEditors()
  }

  function confirmDataAction() {
    if (!dataAction) return
    if (dataAction === 'delete') deleteAllLocalData()
    else resetToSample()

    resetEditors(dataAction === 'delete')
    setDataAction(null)
  }

  return (
    <section ref={pageRef} aria-labelledby="profile-heading">
      <h1 id="profile-heading" className="sr-only">Profile</h1>
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        <div key={editorVersion} className="min-w-0 space-y-5 xl:col-span-8">
          {profile.isSample && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-4">
              <p className={messageClass}>You are viewing a sample student profile.</p>
              <button type="button" onClick={startOwnProfile} className={`careerku-btn-secondary ${buttonClass}`}>
                Start with my own profile
              </button>
            </div>
          )}
          <AcademicProfileForm profile={profile} onSave={updateProfile} />
          <ClaimedSkills skills={profile.claimedSkills} onAdd={addClaimedSkill} onRemove={removeClaimedSkill} />
          <section aria-labelledby="profile-evidence-heading" data-anim="profile-card" className={panelClass}>
            <div className="flex items-center gap-2.5">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-[var(--bg-card)] text-[var(--text-primary)]">
                <Briefcase aria-hidden="true" className="size-4.5" />
              </span>
              <div>
                <h2 id="profile-evidence-heading" className={headingClass}>Evidence</h2>
                <p className={messageClass}>Record projects, experience, or coursework that supports your skills.</p>
              </div>
            </div>
            <EvidenceList evidence={profile.evidence} onRemove={removeEvidence} />
            <EvidenceForm onSubmit={addEvidence} />
          </section>
        </div>

        <aside className="min-w-0 space-y-4 xl:col-span-4">
          <section aria-labelledby="profile-summary-heading" data-anim="profile-card" className="careerku-sheet sticky top-5 space-y-3 rounded-3xl p-5">
            <h2 id="profile-summary-heading" className={headingClass}>Profile summary</h2>
            <dl className="grid grid-cols-2 gap-3">
              <div data-anim="impact-tile" className="careerku-card rounded-2xl p-4">
                <dt className="text-xs text-[var(--text-secondary)]">Claimed skills</dt>
                <dd className="mt-1 text-2xl font-bold tabular-nums text-[var(--accent-indigo)]">{profile.claimedSkills.length}</dd>
              </div>
              <div data-anim="impact-tile" className="careerku-card rounded-2xl p-4">
                <dt className="text-xs text-[var(--text-secondary)]">Evidence items</dt>
                <dd className="mt-1 text-2xl font-bold tabular-nums text-[var(--status-success-text)]">{profile.evidence.length}</dd>
              </div>
            </dl>
          </section>
          <section aria-labelledby="your-data-heading" data-anim="profile-card" className={panelClass}>
            <h2 id="your-data-heading" className={headingClass}>Your data</h2>
            <p className={messageClass}>
              Your profile is stored only in this browser. Posting text you submit for extraction is sent to the extraction service.
            </p>
            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={() => setDataAction('restore')} className={`careerku-btn-secondary ${buttonClass}`}>Restore sample</button>
              <button
                type="button"
                onClick={() => setDataAction('delete')}
                className={`border border-[var(--status-danger-border)] text-[var(--status-danger-text)] hover:bg-[var(--status-danger-soft)] ${buttonClass}`}
              >
                Delete all my data
              </button>
            </div>
            {deletionRequested && (
              <p role="status" className={messageClass}>
                The sample profile is now active. Removal of saved data from this browser could not be confirmed.
              </p>
            )}
          </section>
        </aside>
      </div>

      {confirmation && (
        <dialog
          ref={dialogRef}
          aria-labelledby="profile-confirmation-title"
          aria-describedby="profile-confirmation-description"
          onCancel={(event) => {
            event.preventDefault()
            setDataAction(null)
          }}
          className="fixed inset-0 m-auto w-[calc(100vw_-_2rem)] max-w-md space-y-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5 shadow-xl backdrop:bg-black/40"
        >
          <h2 id="profile-confirmation-title" className={headingClass}>{confirmation.title}</h2>
          <p id="profile-confirmation-description" className={messageClass}>{confirmation.description}</p>
          <div className="flex flex-wrap justify-end gap-2">
            <button
              ref={cancelButtonRef}
              type="button"
              onClick={() => setDataAction(null)}
              className={`careerku-btn-secondary ${buttonClass}`}
            >
              Cancel
            </button>
            <button type="button" onClick={confirmDataAction} className={`careerku-btn-primary ${buttonClass}`}>
              {confirmation.button}
            </button>
          </div>
        </dialog>
      )}
    </section>
  )
}
