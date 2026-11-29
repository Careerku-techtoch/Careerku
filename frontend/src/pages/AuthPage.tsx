import { useState } from 'react'
import type { FormEvent } from 'react'
import { AlertCircle, ArrowLeft, ArrowRight, BookOpen, Check, Eye, Moon, Sparkles, Sun } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { CareerkuLogo } from '@/components/CareerkuLogo'
import { ToastBanner } from '@/components/ToastBanner'
import { useCareerku } from '@/hooks'

export type AuthMode = 'login' | 'register'

interface AuthPageProps {
  initialMode?: AuthMode
}

const ONBOARDING_STEPS = [
  { number: '1', title: 'Set up your profile', active: true },
  { number: '2', title: 'Assess internship requirements', active: false },
  { number: '3', title: 'Add evidence and reassess', active: false },
] as const

const WORKSPACE_AREAS = ['Internships', 'Assessment', 'Evidence', 'Preparation'] as const

const labelClass = 'mb-1.5 block text-xs font-semibold text-[var(--text-primary)]'
const inputClass = 'w-full rounded-xl border px-3.5 py-2.5 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none sm:text-[13px]'
const inputTone = 'border-transparent bg-[var(--bg-subtle)] focus:border-[var(--border-strong)] focus:bg-[var(--bg-card)]'

function DemoAuthForm({ isLogin }: { isLogin: boolean }) {
  const { profile, clearProfile, updateProfile } = useCareerku()
  const navigate = useNavigate()
  const [draft, setDraft] = useState({ name: '', email: '', university: '' })
  const [nameError, setNameError] = useState(false)
  const passwordNotice = isLogin ? 'demo-auth-notice' : 'demo-password-notice'

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (isLogin) {
      navigate('/discover')
      return
    }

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
      {!isLogin && (
        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
          <div>
            <label htmlFor="auth-fullname" className={labelClass}>Full Name</label>
            <input
              id="auth-fullname"
              name="name"
              type="text"
              autoComplete="name"
              required
              value={draft.name}
              aria-invalid={nameError}
              aria-describedby={nameError ? 'auth-fullname-error' : undefined}
              onChange={(event) => {
                setDraft({ ...draft, name: event.currentTarget.value })
                setNameError(false)
              }}
              placeholder="Raka Pratama"
              className={`${inputClass} ${nameError ? 'border-rose-500 bg-rose-50/50 dark:bg-rose-500/10' : inputTone}`}
            />
            {nameError && (
              <p id="auth-fullname-error" role="alert" className="mt-1.5 flex items-center gap-1 text-[11px] font-medium text-rose-500">
                <AlertCircle aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />
                <span>Enter your full name.</span>
              </p>
            )}
          </div>

          <div>
            <label htmlFor="auth-university" className={labelClass}>
              University <span className="font-normal text-[var(--text-muted)]">(Optional)</span>
            </label>
            <input
              id="auth-university"
              name="university"
              type="text"
              autoComplete="organization"
              value={draft.university}
              onChange={(event) => setDraft({ ...draft, university: event.currentTarget.value })}
              placeholder="Universitas Indonesia"
              className={`${inputClass} ${inputTone}`}
            />
          </div>
        </div>
      )}

      <div>
        <label htmlFor="auth-email" className={labelClass}>Email Address</label>
        <input
          id="auth-email"
          name={isLogin ? undefined : 'email'}
          type="email"
          autoComplete={isLogin ? 'off' : 'email'}
          value={isLogin ? profile.email : draft.email}
          disabled={isLogin}
          required={!isLogin}
          aria-describedby={isLogin ? 'demo-auth-notice' : undefined}
          onChange={isLogin ? undefined : (event) => setDraft({ ...draft, email: event.currentTarget.value })}
          placeholder="student@university.ac.id"
          className={`${inputClass} ${inputTone}`}
        />
      </div>

      <div>
        <label htmlFor="auth-password" className={labelClass}>Password</label>
        <div className="relative">
          <input
            id="auth-password"
            type="password"
            autoComplete="off"
            disabled
            aria-describedby={passwordNotice}
            placeholder="Enter your password"
            className="w-full rounded-xl border border-transparent bg-[var(--bg-subtle)] py-2.5 pl-3.5 pr-10 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none sm:text-[13px]"
          />
          <button
            type="button"
            disabled
            aria-label="Show password"
            aria-describedby={passwordNotice}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]"
          >
            <Eye aria-hidden="true" className="h-4 w-4" />
          </button>
        </div>
        {!isLogin && (
          <p id="demo-password-notice" className="mt-1.5 text-[11px] text-[var(--text-muted)]">
            Password is disabled in this demo.
          </p>
        )}
      </div>

      {isLogin && (
        <div className="flex items-center justify-between pt-0.5">
          <button type="button" disabled aria-describedby="demo-auth-notice" className="inline-flex items-center gap-2 text-xs text-[var(--text-secondary)]">
            <span
              aria-hidden="true"
              className="flex h-4 w-4 items-center justify-center rounded-sm border border-[#191b1e] bg-[#191b1e] text-white transition-colors dark:border-[#f1f2ea] dark:bg-[#f1f2ea] dark:text-[#181a18]"
            >
              <Check className="h-3 w-3" strokeWidth={3} />
            </span>
            <span>Remember me</span>
          </button>

          <button type="button" disabled aria-describedby="demo-auth-notice" className="text-xs font-semibold text-[var(--accent-indigo)]">
            Forgot password?
          </button>
        </div>
      )}

      <button type="submit" className="careerku-btn-primary mt-2 inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl py-3 text-xs font-semibold shadow-sm transition-all sm:text-[13px]">
        <span>{isLogin ? 'Log In' : 'Get Started'}</span>
        <ArrowRight aria-hidden="true" className="h-3.5 w-3.5" />
      </button>
    </form>
  )
}

export function AuthPage({ initialMode = 'login' }: AuthPageProps) {
  const { profile, theme, setTheme } = useCareerku()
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

        <main className="flex flex-col justify-between px-6 py-6 sm:px-12 lg:col-span-6 lg:px-16 lg:py-8">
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
                  Log In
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
                  Sign Up
                </Link>
              </nav>
            </div>

            <div className="mb-6">
              <h2 id="demo-auth-heading" className="text-2xl font-bold tracking-[-0.025em] text-[var(--text-primary)] sm:text-[28px]">
                {isLogin ? 'Welcome Back!' : 'Set up your demo profile'}
              </h2>
              <p id="demo-auth-notice" className="mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)] sm:text-[13px]">
                Demo sign-in: no account is created.{' '}
                {isLogin
                  ? 'Email, password, Remember me, and password reset are disabled.'
                  : profile.isSample
                    ? 'Your details replace the sample profile in this browser.'
                    : 'Your profile is saved only in this browser.'}
              </p>
            </div>

            <DemoAuthForm key={initialMode} isLogin={isLogin} />

            {/* Divider */}
            <div className="my-5 flex items-center gap-3">
              <div className="h-px flex-1 bg-[var(--border-subtle)]" />
              <span id="demo-social-notice" className="text-[11px] font-medium text-[var(--text-muted)]">
                Social sign-in is disabled in this demo
              </span>
              <div className="h-px flex-1 bg-[var(--border-subtle)]" />
            </div>

            {/* OAuth Row (Google & GitHub) */}
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                disabled
                aria-describedby="demo-social-notice"
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] py-2.5 text-xs font-semibold text-[var(--text-primary)] shadow-2xs transition-colors"
              >
                <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden="true">
                  <path
                    fill="#4285F4"
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                  />
                </svg>
                <span>Google</span>
              </button>

              <button
                type="button"
                disabled
                aria-describedby="demo-social-notice"
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] py-2.5 text-xs font-semibold text-[var(--text-primary)] shadow-2xs transition-colors"
              >
                <svg
                  viewBox="0 0 24 24"
                  className="h-4 w-4"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844a9.59 9.59 0 0 1 2.504.337c1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.02 10.02 0 0 0 22 12.017C22 6.484 17.522 2 12 2z" />
                </svg>
                <span>GitHub</span>
              </button>
            </div>

            <p className="mt-6 text-center text-xs text-[var(--text-secondary)]">
              {isLogin ? 'Want to use your own details? ' : 'Already set up your profile? '}
              <Link
                to={isLogin ? '/register' : '/login'}
                className="cursor-pointer font-semibold text-[var(--text-primary)] underline-offset-2 hover:underline"
              >
                {isLogin ? 'Sign up' : 'Log in'}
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
