import { BookOpen, FileText, FlaskConical } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import type { Opportunity } from '@/domain/types'
import { DataOriginBadge } from './DataOriginBadge'

const localTimestamp = '2026-11-29T12:00:00'

describe('DataOriginBadge', () => {
  it.each<[Opportunity['origin'], string, LucideIcon]>([
    ['sample', 'Sample data', BookOpen],
    ['fixture', 'Fixture result', FlaskConical],
    ['extracted', 'Extracted', FileText],
  ])('renders the %s label and a distinct decorative icon', (origin, label, Icon) => {
    const markup = renderToStaticMarkup(<DataOriginBadge origin={origin} extractedAt={null} sourceUrl={null} />)

    expect(markup).toContain(`<span>${label}</span>`)
    expect(markup).toContain(renderToStaticMarkup(<Icon aria-hidden="true" className="size-3.5 shrink-0" />))
    expect(markup).not.toMatch(/verified|live listing|official source/i)
  })

  it('shows the local calendar date and a machine-readable timestamp for extracted data', () => {
    const markup = renderToStaticMarkup(<DataOriginBadge origin="extracted" extractedAt={localTimestamp} sourceUrl={null} />)

    expect(markup).toContain(`Extracted <time dateTime="${new Date(localTimestamp).toISOString()}">Nov 29, 2026</time>`)
  })

  it('accepts the offset form of an extraction timestamp', () => {
    const markup = renderToStaticMarkup(
      <DataOriginBadge origin="extracted" extractedAt="2026-11-29T12:00:00+07:00" sourceUrl={null} />,
    )

    expect(markup).toContain('<time dateTime="2026-11-29T05:00:00.000Z">')
  })

  it.each<[Opportunity['extractedAt']]>([[null], [''], ['   '], ['yesterday'], ['2026'], ['2026-02-30T12:00:00Z']])(
    'shows Extracted without a date for timestamp %s',
    (extractedAt) => {
      const markup = renderToStaticMarkup(<DataOriginBadge origin="extracted" extractedAt={extractedAt} sourceUrl={null} />)

      expect(markup).toContain('<span>Extracted</span>')
      expect(markup).not.toMatch(/<time|Invalid Date/)
    },
  )

  it.each(['http://example.com/post', 'https://example.com/post'])('renders %s as a native source link', (sourceUrl) => {
    const markup = renderToStaticMarkup(
      <DataOriginBadge origin="extracted" extractedAt={null} sourceUrl={` ${sourceUrl} `} />,
    )

    expect(markup).toContain(`<a href="${sourceUrl}" target="_blank" rel="noopener noreferrer"`)
    expect(markup).toContain('View source')
  })

  it.each<[Opportunity['sourceUrl']]>([
    [null], [''], ['   '], ['/post'], ['example.com'], ['https://'], ['https:/example.com'],
    ['javascript:void(0)'], ['data:text/plain,example'], ['ftp://example.com/post'],
  ])('omits the source link for %s', (sourceUrl) => {
    const markup = renderToStaticMarkup(
      <DataOriginBadge origin="extracted" extractedAt={localTimestamp} sourceUrl={sourceUrl} />,
    )

    expect(markup).not.toMatch(/<a |View source/)
    expect(markup).toContain('<time ')
  })

  it.each(['sample', 'fixture'] as const)('omits the date and link for %s even when metadata is supplied', (origin) => {
    const markup = renderToStaticMarkup(
      <DataOriginBadge origin={origin} extractedAt={localTimestamp} sourceUrl="https://example.com/post" />,
    )

    expect(markup).not.toMatch(/<time|<a |View source/)
  })
})
