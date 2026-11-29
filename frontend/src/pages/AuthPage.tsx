import { useState } from 'react'
import type { FormEvent } from 'react'
import { ArrowLeft, ArrowRight, BookOpen, Moon, Sparkles, Sun } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { CareerkuLogo } from '@/components/CareerkuLogo'
import { ToastBanner } from '@/components/ToastBanner'
import { useCareerku } from '@/hooks'

export type AuthMode = 'login' | 'register'

interface AuthPageProps {
  initialMode?: AuthMode
}

const focusClass = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-brand)]'
const inputClass = `w-full rounded-xl border border-transparent bg-[var(--bg-subtle)] px-3.5 py-2.5 text-xs text-[var(--text-primary)] focus:border-[var(--border-strong)] focus:bg-[var(--bg-card)] aria-invalid:border-[var(--status-danger)] sm:text-[13px] ${focusClass}`
const buttonClass = `inline-flex w-full items-center justify-center gap-2 rounded-xl py-3 text-xs font-semibold shadow-sm transition-all sm:text-[13px] ${focusClass}`
const registrationFields = [
  { field: 'name', label: 'Full name', type: 'text', autoComplete: 'name', required: true },
  { field: 'email', label: 'Email', type: 'email', autoComplete: 'email', required: true },
  { field: 'university', label: 'University (optional)', type: 'text', autoComplete: 'organization', required: false },
] as const

const ONBOARDING_STEPS = [
  { number: '1', title: 'Set up your profile', active: true },
  { number: '2', title: 'Assess internship requirements', active: false },
  { number: '3', title: 'Add evidence and reassess', active: false },
] as const

const WORKSPACE_AREAS = ['Internships', 'Assessment', 'Evidence', 'Preparation'] as const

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
            <label htmlFor={`register-${field}`} className="block text-xs font-semibold text-[var(--text-primary)]">{label}</label>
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
  const navigate = useNavigate()
  const isLogin = initialMode === 'login'

  return (
    <>
      <div className="grid min-h-screen w-full grid-cols-1 bg-[var(--bg-card)] text-[var(--text-primary)] lg:grid-cols-12">
        <div className="p-3 sm:p-4 lg:col-span-6 lg:p-5">
          <div className="relative flex h-full min-h-[380px] w-full flex-col justify-between overflow-hidden rounded-[28px] bg-[#16181c] p-7 text-white sm:p-10 lg:min-h-[calc(100vh-2.5rem)] lg:p-11">
            {/* Editorial Campus Collaboration Background Photography */}
            <img
              src="/images/auth-campus.jpg"
              alt="Indonesian undergraduate students collaborating with a laptop and notebook in a sunlit campus atrium"
              className="pointer-events-none absolute inset-0 h-full w-full object-cover object-[center_35%]"
            />

            {/* Balanced Editorial Scrim: Keeps Subjects Vivid While Ensuring Crisp Text */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0d0f13]/90 via-[#0d0f13]/20 to-[#0d0f13]/55"
            />

            {/* Subtle Top-Right Brand Forest Tint */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  'radial-gradient(ellipse 65% 50% at 85% 15%, rgba(30, 86, 64, 0.28) 0%, transparent 70%)',
              }}
            />

            {/* Top Bar inside Showcase Panel */}
            <div className="relative z-10 flex items-center justify-between gap-4">
              <button
                type="button"
                onClick={() => navigate('/')}
                aria-label="Careerku home"
                className="cursor-pointer transition-opacity hover:opacity-85"
              >
                <CareerkuLogo size="md" showWordmark inverted />
              </button>

              <nav
                aria-label="Landing shortcuts"
                className="hidden items-center gap-5 text-xs font-medium text-white/80 sm:flex"
              >
                <button
                  type="button"
                  onClick={() => navigate('/')}
                  className="cursor-pointer hover:text-white"
                >
                  Home
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/discover')}
                  className="cursor-pointer hover:text-white"
                >
                  Opportunities
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/analyze')}
                  className="cursor-pointer hover:text-white"
                >
                  Assessment
                </button>
              </nav>
            </div>

            {/* Bottom Showcase Copy (Adapts cleanly between Login & Register) */}
            <div className="relative z-10 mt-auto pt-6">
              {isLogin ? (
                <>
                  {/* Demo information in the original glass pill */}
                  <div className="mb-5 inline-flex items-center gap-3 rounded-full border border-white/20 bg-black/35 py-1.5 pl-2 pr-4 backdrop-blur-md">
                    <BookOpen aria-hidden="true" className="ml-1 size-4 text-[#8cd4b5]" />
                    <span className="text-xs font-medium text-white/95">Careerku demo</span>
                  </div>

                  <h1 className="max-w-md text-3xl font-semibold leading-[1.08] tracking-[-0.03em] text-white sm:text-4xl lg:text-[46px]">
                    Your career path,
                    <br />
                    always in focus.
                  </h1>
                  <p className="mt-4 max-w-md text-xs leading-relaxed text-white/80 sm:text-sm">
                    Your profile, evidence, and internship assessments stay in this browser.
                  </p>
                </>
              ) : (
                <>
                  {/* Onboarding Pill + 3 Step Cards (Ninth Signature) */}
                  <div className="mb-4 inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-black/35 px-3.5 py-1.5 text-[11px] font-medium text-white/95 backdrop-blur-md">
                    <Sparkles aria-hidden="true" className="h-3.5 w-3.5 text-[#8cd4b5]" />
                    <span>Prepare for internships in 3 steps</span>
                  </div>

                  <h1 className="max-w-md text-3xl font-semibold leading-[1.08] tracking-[-0.03em] text-white sm:text-4xl lg:text-[44px]">
                    Start your journey
                    <br />
                    with clear direction.
                  </h1>
                  <p className="mt-3 max-w-md text-xs leading-relaxed text-white/80 sm:text-sm">
                    Set up your local profile to assess internship requirements and prepare with evidence.
                  </p>

                  {/* 3 Onboarding Step Cards */}
                  <div className="mt-6 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                    {ONBOARDING_STEPS.map((step) => (
                      <div
                        key={step.number}
                        className={`flex min-h-[108px] flex-col justify-between rounded-2xl p-4 transition-all ${
                          step.active
                            ? 'bg-white text-[#181a1d] shadow-lg'
                            : 'border border-white/20 bg-black/35 text-white/90 backdrop-blur-md'
                        }`}
                      >
                        <span
                          className={`flex h-6 w-6 items-center justify-center rounded-full text-[11px] font-bold ${
                            step.active
                              ? 'bg-[#191b1e] text-white'
                              : 'bg-white/15 text-white/90'
                          }`}
                        >
                          {step.number}
                        </span>
                        <p className="mt-4 text-xs font-semibold leading-snug">{step.title}</p>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>
          </div>
        </div>


        <main className={`flex flex-col justify-between px-6 py-6 sm:px-12 lg:col-span-6 lg:px-16 lg:py-8 ${isLogin ? 'sm:max-lg:min-h-[46.75rem]' : ''}`}>
          {/* Top Utility Row: Back to Home + Theme Toggle */}
          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={() => navigate('/')}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]"
            >
              <ArrowLeft aria-hidden="true" className="h-3.5 w-3.5" />
              <span>Back to Home</span>
            </button>

            <button
              type="button"
              onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}
              aria-label="Toggle theme"
              title={theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
              className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-sheet)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            >
              {theme === 'light' ? <Moon aria-hidden="true" className="h-4 w-4" /> : <Sun aria-hidden="true" className="h-4 w-4" />}
            </button>
          </div>


          <section aria-labelledby="demo-auth-heading" className="mx-auto my-auto w-full max-w-[420px] py-8">
            {/* Brand Emblem + Mode Toggle */}
            <div className="mb-6 flex items-center justify-between gap-4">
              <CareerkuLogo size="md" />

              <nav aria-label="Demo options" className="inline-flex rounded-full border border-[var(--border-subtle)] bg-[var(--bg-sheet)] p-1">
                <Link
                  to="/login"
                  aria-current={isLogin ? 'page' : undefined}
                  className={`cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all ${
                    isLogin
                      ? 'bg-[#191b1e] text-white shadow-2xs dark:bg-[#f1f2ea] dark:text-[#181a18]'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  Sign in
                </Link>
                <Link
                  to="/register"
                  aria-current={isLogin ? undefined : 'page'}
                  className={`cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all ${
                    !isLogin
                      ? 'bg-[#191b1e] text-white shadow-2xs dark:bg-[#f1f2ea] dark:text-[#181a18]'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  Set up a profile
                </Link>
              </nav>
            </div>


            <div className="mb-6">
              <h2 id="demo-auth-heading" className="text-2xl font-bold tracking-[-0.025em] text-[var(--text-primary)] sm:text-[28px]">
                {isLogin ? 'Welcome Back!' : 'Set up your demo profile'}
              </h2>
              <p className="mt-1.5 text-xs font-semibold sm:text-[13px]">Demo sign-in: no account is created</p>
              <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)] sm:text-[13px]">
                {isLogin
                  ? 'Continue to opportunities with your local profile.'
                  : 'Save your details in this browser to assess your readiness for internships.'}
              </p>
            </div>

            {isLogin ? (
              <Link to="/discover" className={'careerku-btn-primary ' + buttonClass}>
                Continue to Opportunities
                <ArrowRight aria-hidden="true" className="size-3.5 shrink-0" />
              </Link>
            ) : <DemoRegistration />}

            <p className="mt-6 text-center text-xs text-[var(--text-secondary)]">
              {isLogin ? 'Want to use your own details? ' : 'Already set up your profile? '}
              <Link to={isLogin ? '/register' : '/login'} className="font-semibold text-[var(--text-primary)] underline-offset-2 hover:underline">
                {isLogin ? 'Set up a profile' : 'Sign in to the demo'}
              </Link>
            </p>
          </section>

          <div className="mx-auto w-full max-w-[420px] border-t border-[var(--border-subtle)]/80 pt-4">
            <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.12em] text-[var(--text-muted)]">One Workspace For</p>
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold text-[var(--text-secondary)]">
              {WORKSPACE_AREAS.map((item) => <span key={item}>{item}</span>)}
            </div>
          </div>
        </main>
      </div>
      <ToastBanner />
    </>
  )
}
