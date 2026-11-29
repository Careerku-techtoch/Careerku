import { useLayoutEffect, useMemo, useRef, useState } from 'react'
import gsap from 'gsap'
import { Plus, Search } from 'lucide-react'
import { ExtractOpportunityPanel } from '@/components/extraction/ExtractOpportunityPanel'
import { OpportunityCard } from '@/components/OpportunityCard'
import { useCareerku } from '@/hooks'
import {
  filterDiscoverCatalog,
  formalEligibilityOptions,
  getDiscoverCatalog,
  opportunitySortOptions,
} from './discoverOpportunities'
import type { DiscoverFilters } from './discoverOpportunities'

const defaultFilters: DiscoverFilters = { query: '', formalEligibility: 'all', sortBy: 'deadline' }
const controlClass = 'w-full min-w-0 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-sheet)] px-3 py-2 text-sm text-[var(--text-primary)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-brand)]'
const labelClass = 'text-sm font-medium text-[var(--text-primary)]'

export function DiscoverPage() {
  const { opportunities, assessments, addExtractedOpportunity, openOpportunityDetail, showToast } =
    useCareerku()
  const [filters, setFilters] = useState(defaultFilters)
  const [isExtractOpen, setIsExtractOpen] = useState(false)
  const sectionRef = useRef<HTMLElement>(null)
  const filterKey = `${filters.formalEligibility}|${filters.sortBy}`
  const previousFilterKey = useRef(filterKey)

  const catalog = useMemo(() => getDiscoverCatalog(opportunities, assessments), [opportunities, assessments])
  const visibleEntries = useMemo(() => filterDiscoverCatalog(catalog.entries, filters), [catalog, filters])
  const visibleCount = visibleEntries.length

  useLayoutEffect(() => {
    const media = gsap.matchMedia()
    media.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.timeline({ defaults: { ease: 'power3.out' } })
        .from('[data-anim="header"]', { y: 16, opacity: 0, duration: 0.45, clearProps: 'transform,opacity' })
        .from('[data-anim="kpi-card"]', { y: 20, opacity: 0, duration: 0.48, stagger: 0.06, clearProps: 'transform,opacity' }, '-=0.28')
        .from('[data-anim="catalog-panel"]', { y: 22, opacity: 0, duration: 0.52, clearProps: 'transform,opacity' }, '-=0.28')
    }, sectionRef)
    return () => media.revert()
  }, [])

  useLayoutEffect(() => {
    if (previousFilterKey.current === filterKey) return
    previousFilterKey.current = filterKey
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const cards = sectionRef.current?.querySelectorAll('[data-anim="opp-card"]')
    if (!cards?.length) return

    const animation = gsap.from(cards, {
      y: 12,
      opacity: 0,
      duration: 0.34,
      stagger: 0.04,
      ease: 'power2.out',
      clearProps: 'transform,opacity',
      overwrite: 'auto',
    })
    return () => { animation.revert() }
  }, [filterKey])

  return (
    <section ref={sectionRef} aria-labelledby="opportunities-heading" className="space-y-6 pb-6 pt-2">
      <div
        data-anim="header"
        className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"
      >
        <h1
          id="opportunities-heading"
          className="text-2xl font-bold tracking-tight text-[var(--text-primary)] sm:text-3xl"
        >
          Opportunities
        </h1>
        <button
          type="button"
          onClick={() => setIsExtractOpen(true)}
          className="careerku-btn-primary inline-flex w-fit cursor-pointer items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-brand)] sm:text-sm"
        >
          <Plus aria-hidden="true" className="size-4" />
          <span>Add opportunity</span>
        </button>
      </div>

      <dl aria-label="Internship summary" className="grid gap-3 sm:grid-cols-3">
        {[
          { label: 'Internships listed', value: catalog.total },
          { label: 'Need assessment or review', value: catalog.needsReview },
          { label: 'Extracted internships', value: catalog.extracted },
        ].map(({ label, value }) => (
          <div key={label} data-anim="kpi-card" className="careerku-card flex flex-col gap-1 rounded-2xl p-4 sm:p-5">
            <dt className="text-sm text-[var(--text-secondary)]">{label}</dt>
            <dd className="text-2xl font-semibold tabular-nums text-[var(--text-primary)]">{value}</dd>
          </div>
        ))}
      </dl>

      <div data-anim="catalog-panel" className="careerku-card space-y-5 rounded-3xl p-4 sm:p-6">
        <div className="grid gap-3 md:grid-cols-[2fr_1fr_1fr]">
          <label className="min-w-0 space-y-1.5">
            <span className={labelClass}>Search internships</span>
            <span className="relative block">
              <Search aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[var(--text-muted)]" />
              <input
                type="search"
                value={filters.query}
                onChange={(event) => setFilters({ ...filters, query: event.currentTarget.value })}
                placeholder="Role, organization, or skill"
                className={`${controlClass} pl-9`}
              />
            </span>
          </label>

          <label className="min-w-0 space-y-1.5">
            <span className={labelClass}>Formal eligibility</span>
            <select
              value={filters.formalEligibility}
              onChange={(event) => {
                const option = formalEligibilityOptions.find(({ value }) => value === event.currentTarget.value)
                if (option) setFilters({ ...filters, formalEligibility: option.value })
              }}
              className={controlClass}
            >
              {formalEligibilityOptions.map(({ value, label }) => <option key={value} value={value}>{label}</option>)}
            </select>
          </label>

          <label className="min-w-0 space-y-1.5">
            <span className={labelClass}>Sort by</span>
            <select
              value={filters.sortBy}
              onChange={(event) => {
                const option = opportunitySortOptions.find(({ value }) => value === event.currentTarget.value)
                if (option) setFilters({ ...filters, sortBy: option.value })
              }}
              className={controlClass}
            >
              {opportunitySortOptions.map(({ value, label }) => <option key={value} value={value}>{label}</option>)}
            </select>
          </label>
        </div>

        <p role="status" className="text-sm text-[var(--text-secondary)]">
          Showing {visibleCount} {visibleCount === 1 ? 'internship' : 'internships'}
        </p>

        {visibleCount === 0 ? (
          <div className="rounded-2xl border border-dashed border-[var(--border-strong)] bg-[var(--bg-sheet)] p-8 text-center">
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
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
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
