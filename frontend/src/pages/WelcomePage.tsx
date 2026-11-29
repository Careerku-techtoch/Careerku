import { ArrowRight, Moon, Sun } from 'lucide-react'
import { Link } from 'react-router-dom'
import { CareerkuLogo } from '@/components/CareerkuLogo'
import { AssessmentChips } from '@/components/assessment/AssessmentChips'
import { DataOriginBadge } from '@/components/assessment/DataOriginBadge'
import { useCareerku } from '@/hooks'

const workflow = [
  { title: 'Discover', description: 'Browse internships and read their requirements.' },
  { title: 'Assess', description: 'Check formal eligibility, stated skills, and supporting evidence separately.' },
  { title: 'Understand', description: 'Read the reason for each result and identify gaps you can work on.' },
  { title: 'Improve', description: 'Start a preparation plan and add evidence for a specific requirement.' },
  { title: 'Reassess', description: 'Compare updated requirement statuses with your starting point.' },
]

const focusClass = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-brand)]'
const buttonClass = `inline-flex w-fit items-center gap-2 rounded-full px-4 py-2.5 text-sm font-semibold ${focusClass}`

export function WelcomePage() {
  const { opportunities, assessments, theme, setTheme } = useCareerku()
  const sample = opportunities.find(({ origin }) => origin === 'sample')
  const assessment = sample ? assessments[sample.id] : undefined
  const supportedCount = assessment?.results.filter(({ status }) => status === 'supported').length
  const samplePath = sample ? `/analyze?${new URLSearchParams({ opportunity: sample.id })}` : undefined

  return (
    <div className="min-h-screen bg-[var(--bg-shell)] text-[var(--text-primary)]">
      <header className="border-b border-[var(--border-subtle)] bg-[var(--bg-card)]">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <Link to="/" aria-label="Careerku home" className={`rounded-lg ${focusClass}`}>
            <CareerkuLogo size="sm" showWordmark />
          </Link>
          <nav aria-label="Welcome navigation" className="flex flex-wrap items-center gap-2 sm:gap-4">
            <a href="#how-it-works" className={`hidden rounded-sm text-sm font-medium sm:inline ${focusClass}`}>How it works</a>
            <Link to="/login" className={`careerku-btn-secondary ${buttonClass}`}>Demo sign-in</Link>
            <button
              type="button"
              aria-label="Toggle theme"
              onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}
              className={`inline-flex size-9 items-center justify-center rounded-full border border-[var(--border-subtle)] ${focusClass}`}
            >
              {theme === 'light' ? <Moon aria-hidden="true" className="size-4" /> : <Sun aria-hidden="true" className="size-4" />}
            </button>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-12 px-4 py-8 sm:space-y-16 sm:px-6 sm:py-12">
        <section aria-labelledby="welcome-heading" className="grid items-center gap-6 lg:grid-cols-2 lg:gap-12">
          <div className="min-w-0 space-y-5">
            <h1 id="welcome-heading" className="max-w-xl text-4xl font-bold leading-tight tracking-tight sm:text-6xl">
              Prepare with evidence.
            </h1>
            <p className="max-w-lg text-base leading-relaxed text-[var(--text-secondary)] sm:text-lg">
              Careerku helps undergraduate students understand internship requirements and prepare with evidence.
            </p>
            <div className="flex flex-wrap items-center gap-3">
              {samplePath && (
                <Link to={samplePath} className={`careerku-btn-primary ${buttonClass}`}>
                  Try the sample assessment
                  <ArrowRight aria-hidden="true" className="size-4 shrink-0" />
                </Link>
              )}
              <Link to="/discover" className={`careerku-btn-secondary ${buttonClass}`}>Browse opportunities</Link>
            </div>
          </div>
          <img
            src="/images/hero-campus.jpg"
            alt="Students working together on campus"
            className="aspect-[4/3] w-full rounded-3xl object-cover object-center lg:aspect-[5/4]"
          />
        </section>

        <section aria-labelledby="sample-heading" className="careerku-card min-w-0 space-y-4 rounded-3xl p-5 sm:p-7">
          <h2 id="sample-heading" className="text-2xl font-semibold tracking-tight">Sample assessment</h2>
          {sample ? (
            <div className="space-y-3">
              <DataOriginBadge origin={sample.origin} extractedAt={sample.extractedAt} sourceUrl={sample.sourceUrl} />
              <div>
                <h3 className="text-lg font-semibold">{sample.title}</h3>
                <p className="text-sm text-[var(--text-secondary)]">{sample.organization}</p>
              </div>
              {assessment ? (
                <>
                  <p className="text-sm font-medium">
                    {supportedCount} {supportedCount === 1 ? 'requirement' : 'requirements'} supported by evidence from the current profile.
                  </p>
                  <AssessmentChips summary={assessment.summary} />
                </>
              ) : (
                <p className="text-sm text-[var(--text-secondary)]">Assessment results are unavailable for this opportunity.</p>
              )}
            </div>
          ) : (
            <p role="status" className="text-sm text-[var(--text-secondary)]">No sample opportunity is available right now.</p>
          )}
        </section>

        <section id="how-it-works" aria-labelledby="workflow-heading" className="space-y-4">
          <h2 id="workflow-heading" className="text-2xl font-semibold tracking-tight sm:text-3xl">
            Requirement-by-requirement assessment
          </h2>
          <p className="text-sm text-[var(--text-secondary)]">
            Rule-based formal eligibility checks use your GPA, semester, and major. Action tasks point to specific requirements.
          </p>
          <ol className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            {workflow.map(({ title, description }) => (
              <li key={title} className="careerku-card min-w-0 space-y-2 rounded-2xl p-4">
                <h3 className="font-semibold">{title}</h3>
                <p className="text-sm leading-relaxed text-[var(--text-secondary)]">{description}</p>
              </li>
            ))}
          </ol>
        </section>

        <section aria-labelledby="extraction-heading" className="space-y-2 border-t border-[var(--border-subtle)] pt-5">
          <h2 id="extraction-heading" className="text-base font-semibold">Opportunity extraction (in progress)</h2>
          <p className="text-sm text-[var(--text-secondary)]">The planned feature will let you paste a posting and review its structured requirements.</p>
        </section>
      </main>

      <footer className="border-t border-[var(--border-subtle)] bg-[var(--bg-card)]">
        <nav aria-label="Footer navigation" className="mx-auto flex max-w-6xl flex-wrap gap-5 px-4 py-5 text-sm sm:px-6">
          <Link to="/discover" className={`rounded-sm ${focusClass}`}>Opportunities</Link>
          <Link to="/analyze" className={`rounded-sm ${focusClass}`}>Assessment</Link>
          <Link to="/profile" className={`rounded-sm ${focusClass}`}>Profile</Link>
        </nav>
      </footer>
    </div>
  )
}
