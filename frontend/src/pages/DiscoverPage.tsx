import { useLayoutEffect, useMemo, useRef, useState } from 'react'
import gsap from 'gsap'
import { ArrowUpRight, GraduationCap, Layers, Plus, Search } from 'lucide-react'
import { ExtractOpportunityPanel } from '@/components/extraction/ExtractOpportunityPanel'
import { OpportunityCard } from '@/components/OpportunityCard'
import { DeadlinePulseGlyph, DocumentReadyGlyph, HighMatchGlyph, MatchIndexGlyph } from '@/components'
import { getDaysUntilDeadline } from '@/utils/format'
import { useCareerku } from '@/hooks'
import {
  filterDiscoverCatalog,
  formalEligibilityOptions,
  getDiscoverCatalog,
  opportunitySortOptions,
} from './discoverOpportunities'
import type { DiscoverFilters } from './discoverOpportunities'

const defaultFilters: DiscoverFilters = { query: '', formalEligibility: 'all', sortBy: 'deadline' }
const controlClass = 'w-full min-w-0 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-sheet)] px-3.5 py-2 text-xs text-[var(--text-primary)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-brand)]'

export function DiscoverPage() {
  const { profile, opportunities, assessments, addExtractedOpportunity, openOpportunityDetail, showToast } =
    useCareerku()
  const [filters, setFilters] = useState(defaultFilters)
  const [isExtractOpen, setIsExtractOpen] = useState(false)
  const sectionRef = useRef<HTMLElement>(null)
  const filterKey = `${filters.formalEligibility}|${filters.sortBy}`
  const previousFilterKey = useRef(filterKey)

  const catalog = useMemo(() => getDiscoverCatalog(opportunities, assessments), [opportunities, assessments])
  const visibleEntries = useMemo(() => filterDiscoverCatalog(catalog.entries, filters), [catalog, filters])
  const visibleCount = visibleEntries.length
  const upcoming = opportunities.filter(({ deadline }) => {
    const days = getDaysUntilDeadline(deadline)
    return days !== null && days >= 0 && days <= 14
  }).length
  const stats = [
    { label: 'Internships listed', value: catalog.total, detail: 'Browse all internship opportunities', icon: HighMatchGlyph, onClick: () => setFilters(defaultFilters) },
    { label: 'Need assessment or review', value: catalog.needsReview, detail: 'At least one requirement is unable to be assessed', icon: MatchIndexGlyph },
    { label: 'Extracted internships', value: catalog.extracted, detail: 'Added from posting text', icon: DocumentReadyGlyph },
    { label: 'Due within 14 days', value: upcoming, detail: 'Click to sort by closest deadline', icon: DeadlinePulseGlyph, onClick: () => setFilters({ ...filters, sortBy: 'deadline' }) },
  ]

  useLayoutEffect(() => {
    const mm = gsap.matchMedia()
    mm.add(
      '(prefers-reduced-motion: no-preference)',
      () => {
        const tl = gsap.timeline({ defaults: { ease: 'power3.out' } })
        tl.from('[data-anim="header"]', {
          y: 16,
          opacity: 0,
          duration: 0.45,
          clearProps: 'transform',
        })
          .from(
            '[data-anim="kpi-card"]',
            {
              y: 20,
              opacity: 0,
              scale: 0.98,
              duration: 0.48,
              stagger: 0.06,
              clearProps: 'transform',
            },
            '-=0.28',
          )
          .from(
            '[data-anim="catalog-panel"]',
            {
              y: 22,
              opacity: 0,
              duration: 0.52,
              clearProps: 'transform',
            },
            '-=0.28',
          )
          .from(
            '[data-anim="opp-card"]',
            {
              y: 16,
              opacity: 0,
              scale: 0.985,
              duration: 0.42,
              stagger: 0.045,
              ease: 'power2.out',
              clearProps: 'transform',
            },
            '-=0.3',
          )
      },
      sectionRef,
    )
    return () => mm.revert()
  }, [])

  useLayoutEffect(() => {
    if (previousFilterKey.current === filterKey) return
    previousFilterKey.current = filterKey

    if (!sectionRef.current) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const cards = sectionRef.current.querySelectorAll('[data-anim="opp-card"]')
    if (cards.length === 0) return

    gsap.fromTo(
      cards,
      { y: 12, opacity: 0, scale: 0.985 },
      {
        y: 0,
        opacity: 1,
        scale: 1,
        duration: 0.34,
        stagger: 0.04,
        ease: 'power2.out',
        clearProps: 'transform',
        overwrite: 'auto',
      },
    )
  }, [filterKey])

  return (
    <section ref={sectionRef} aria-labelledby="opportunities-heading" className="space-y-6 pb-6 pt-2">
      <div
        data-anim="header"
        className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between"
      >
        <div>
          <h1 id="opportunities-heading" className="text-2xl font-bold tracking-tight text-[var(--text-primary)] sm:text-3xl">
            Discover Opportunities
          </h1>
          <p className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-[var(--text-secondary)]">
            <GraduationCap aria-hidden="true" className="size-4 shrink-0 text-[var(--accent-indigo)]" />
            <span>
              {profile.major || 'Major —'} • Semester {profile.semester ?? '—'} • GPA{' '}
              <span className="font-semibold tabular-nums text-[var(--text-primary)]">{profile.gpa?.toFixed(2) ?? '—'}</span>
            </span>
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <a href="/analyze" className="careerku-btn-secondary inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold sm:text-sm">
            <span>Assessment</span>
            <ArrowUpRight aria-hidden="true" className="size-4" />
          </a>
          <button
            type="button"
            onClick={() => setIsExtractOpen(true)}
            className="careerku-btn-primary inline-flex w-fit cursor-pointer items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-brand)] sm:text-sm"
          >
            <Plus aria-hidden="true" className="size-4" />
            <span>Add opportunity</span>
          </button>
        </div>
      </div>

      <div role="group" aria-label="Internship summary" className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map(({ label, value, detail, icon: Icon, onClick }) => {
          const stat = (
            <>
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold uppercase tracking-wide text-[var(--text-secondary)]">{label}</span>
                <Icon className="h-6 w-6 shrink-0 text-[var(--text-primary)] transition-transform duration-200 group-hover:scale-110" />
              </div>
              <div className="mt-3">
                <p className="text-3xl font-bold tabular-nums text-[var(--text-primary)]">{value}</p>
                <p className="mt-1 text-xs text-[var(--text-secondary)]">{detail}</p>
              </div>
            </>
          )
          const tile = 'careerku-card group flex h-full w-full flex-col justify-between rounded-2xl p-5 text-left transition-all hover:border-[var(--border-strong)]'

          return (
            <div key={label} data-anim="kpi-card" className="h-full">
              {onClick
                ? <button type="button" onClick={onClick} className={tile + ' cursor-pointer'}>{stat}</button>
                : <div className={tile}>{stat}</div>}
            </div>
          )
        })}
      </div>

      <div data-anim="catalog-panel" className="careerku-card rounded-3xl p-5 sm:p-6">
        <div>
          <div className="shrink-0">
            <h2 className="text-lg font-bold text-[var(--text-primary)]">Opportunities</h2>
            <p role="status" className="mt-0.5 text-xs text-[var(--text-secondary)]">
              Showing {visibleCount} {visibleCount === 1 ? 'internship' : 'internships'}
            </p>
          </div>
        </div>
        <div className="mt-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-end">
          <div className="flex min-w-0 flex-wrap items-center gap-2">
            <label className="relative min-w-[220px] flex-1 sm:flex-none">
              <span className="sr-only">Search internships</span>
              <span className="relative block">
                <Search aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[var(--text-muted)]" />
                <input
                  type="search"
                  value={filters.query}
                  onChange={(event) => setFilters({ ...filters, query: event.currentTarget.value })}
                  placeholder="Search role, organization, skill..."
                  className={`${controlClass} pl-9`}
                />
              </span>
            </label>

            <label className="min-w-0">
              <span className="sr-only">Formal eligibility</span>
              <select
                value={filters.formalEligibility}
                onChange={(event) => {
                  const option = formalEligibilityOptions.find(({ value }) => value === event.currentTarget.value)
                  if (option) setFilters({ ...filters, formalEligibility: option.value })
                }}
                className={`${controlClass} cursor-pointer`}
              >
                {formalEligibilityOptions.map(({ value, label }) => <option key={value} value={value}>{value === 'all' ? 'Formal eligibility: All' : label}</option>)}
              </select>
            </label>

            <label className="min-w-0">
              <span className="sr-only">Sort by</span>
              <select
                value={filters.sortBy}
                onChange={(event) => {
                  const option = opportunitySortOptions.find(({ value }) => value === event.currentTarget.value)
                  if (option) setFilters({ ...filters, sortBy: option.value })
                }}
                className={`${controlClass} cursor-pointer`}
              >
                {opportunitySortOptions.map(({ value, label }) => <option key={value} value={value}>Sort: {label}</option>)}
              </select>
            </label>
          </div>
        </div>

        {visibleCount === 0 ? (
          <div className="mt-5 flex flex-col items-center rounded-2xl border border-dashed border-[var(--border-strong)] bg-[var(--bg-sheet)] px-6 py-14 text-center">
            <Layers aria-hidden="true" className="mb-2 size-6 text-[var(--text-muted)]" />
            <p className="text-sm font-semibold text-[var(--text-primary)]">
              {catalog.total === 0 ? 'No internships listed.' : 'No internships found for these filters.'}
            </p>
            {catalog.total > 0 && (
              <button
                type="button"
                onClick={() => setFilters(defaultFilters)}
                className="careerku-btn-secondary mt-3 cursor-pointer rounded-full px-4 py-2 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-brand)]"
              >
                Reset filters
              </button>
            )}
          </div>
        ) : (
          <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            {visibleEntries.map(({ opportunity, assessment, supportedCount }) => (
              <div key={opportunity.id} data-anim="opp-card" className="min-w-0">
                <OpportunityCard
                  opportunity={opportunity}
                  assessment={assessment}
                  supportedCount={supportedCount}
                  onViewDetails={openOpportunityDetail}
                />
              </div>
            ))}
          </div>
        )}
      </div>

      <ExtractOpportunityPanel
        isOpen={isExtractOpen}
        onClose={() => setIsExtractOpen(false)}
        onSave={(draft) => {
          const created = addExtractedOpportunity(draft)
          showToast('Opportunity added', created.title)
        }}
      />
    </section>
  )
}
