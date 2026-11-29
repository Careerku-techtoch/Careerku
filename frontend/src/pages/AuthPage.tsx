import { useState } from 'react'
import type { FormEvent } from 'react'
import { ArrowRight, Moon, Sun } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { CareerkuLogo } from '@/components/CareerkuLogo'
import { useCareerku } from '@/hooks'

export type AuthMode = 'login' | 'register'

interface AuthPageProps {
  initialMode?: AuthMode
}

const focusClass = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-brand)]'
const inputClass = `w-full min-w-0 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-sheet)] px-3 py-2.5 text-sm text-[var(--text-primary)] ${focusClass}`
const buttonClass = `inline-flex w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold ${focusClass}`
const registrationFields = [
  { field: 'name', label: 'Full name', type: 'text', autoComplete: 'name', required: true },
  { field: 'email', label: 'Email', type: 'email', autoComplete: 'email', required: true },
  { field: 'university', label: 'University (optional)', type: 'text', autoComplete: 'organization', required: false },
] as const

function DemoRegistration() {
  const { profile, clearProfile, updateProfile } = useCareerku()
  const navigate = useNavigate()
  const [draft, setDraft] = useState({ name: '', email: '', university: '' })
  const [nameError, setNameError] = useState(false)

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const name = draft.name.trim()
    if (!name) {
      setNameError(true)
      return
    }

    if (profile.isSample) clearProfile()
    const university = draft.university.trim()
    updateProfile({
      name,
      email: draft.email.trim(),
      ...(university ? { university } : {}),
    })
    navigate('/profile')
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {registrationFields.map(({ field, label, type, autoComplete, required }) => {
        const invalid = field === 'name' && nameError

        return (
          <div key={field} className="space-y-1.5">
            <label htmlFor={`register-${field}`} className="block text-sm font-medium">{label}</label>
            <input
              id={`register-${field}`}
              name={field}
              type={type}
              autoComplete={autoComplete}
              value={draft[field]}
              required={required}
              aria-invalid={invalid}
              aria-describedby={invalid ? 'register-name-error' : undefined}
              onChange={(event) => {
                setDraft({ ...draft, [field]: event.currentTarget.value })
                if (field === 'name') setNameError(false)
              }}
              className={inputClass}
            />
            {invalid && <p id="register-name-error" role="alert" className="text-sm text-[var(--status-danger-text)]">Enter your full name.</p>}
          </div>
        )
      })}
      {profile.isSample && <p className="text-sm text-[var(--text-secondary)]">Saving your details replaces the sample profile.</p>}
      <button type="submit" className={`careerku-btn-primary cursor-pointer ${buttonClass}`}>
        Save profile and continue
        <ArrowRight aria-hidden="true" className="size-4 shrink-0" />
      </button>
    </form>
  )
}

export function AuthPage({ initialMode = 'login' }: AuthPageProps) {
  const { theme, setTheme } = useCareerku()
  const isLogin = initialMode === 'login'

  return (
    <div className="min-h-screen bg-[var(--bg-shell)] text-[var(--text-primary)]">
      <header className="border-b border-[var(--border-subtle)] bg-[var(--bg-card)]">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <Link to="/" aria-label="Careerku home" className={`rounded-lg ${focusClass}`}>
            <CareerkuLogo size="sm" showWordmark />
          </Link>
          <button
            type="button"
            aria-label="Toggle theme"
            onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}
            className={`inline-flex size-9 items-center justify-center rounded-full border border-[var(--border-subtle)] ${focusClass}`}
          >
            {theme === 'light' ? <Moon aria-hidden="true" className="size-4" /> : <Sun aria-hidden="true" className="size-4" />}
          </button>
        </div>
      </header>

      <main className="mx-auto grid max-w-6xl gap-6 px-4 py-8 sm:px-6 sm:py-12 lg:grid-cols-2">
        <img src="/images/auth-campus.jpg" alt="A campus study space" className="hidden h-full min-h-96 w-full rounded-3xl object-cover lg:block" />
        <section aria-labelledby="demo-auth-heading" className="careerku-card min-w-0 space-y-5 rounded-3xl p-5 sm:p-8">
          <nav aria-label="Demo options" className="flex flex-wrap gap-3 text-sm font-medium">
            <Link
              to="/login"
              aria-current={isLogin ? 'page' : undefined}
              className={`rounded-sm ${isLogin ? 'underline underline-offset-4' : ''} ${focusClass}`}
            >
              Sign in
            </Link>
            <Link
              to="/register"
              aria-current={isLogin ? undefined : 'page'}
              className={`rounded-sm ${isLogin ? '' : 'underline underline-offset-4'} ${focusClass}`}
            >
              Set up a profile
            </Link>
          </nav>
          <div className="space-y-2">
            <h1 id="demo-auth-heading" className="text-2xl font-bold tracking-tight sm:text-3xl">
              {isLogin ? 'Open the Careerku demo' : 'Set up your demo profile'}
            </h1>
            <p className="text-sm font-semibold">Demo sign-in: no account is created</p>
            <p className="text-sm text-[var(--text-secondary)]">
              {isLogin
                ? 'Continue to opportunities. Your profile, evidence, and assessments stay in this browser.'
                : 'Save your profile and evidence in this browser to assess your readiness for internships.'}
            </p>
          </div>
          {isLogin ? (
            <Link to="/discover" className={`careerku-btn-primary ${buttonClass}`}>
              Continue to Opportunities
              <ArrowRight aria-hidden="true" className="size-4 shrink-0" />
            </Link>
          ) : <DemoRegistration />}
        </section>
      </main>
    </div>
  )
}
