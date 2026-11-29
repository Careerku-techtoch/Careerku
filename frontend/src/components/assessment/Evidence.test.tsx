import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'
import { assessOpportunity } from '@/domain/assessment'
import type { EvidenceItem } from '@/domain/types'
import { createSampleOpportunities, SAMPLE_STUDENT_PROFILE } from '@/services/sampleData'
import { EvidenceForm } from './EvidenceForm'
import { EvidenceList } from './EvidenceList'
import { addEvidenceSkill, evidenceDraftSchema, getHttpEvidenceUrl } from './evidenceInput'
import type { EvidenceDraft } from './evidenceInput'

const draft: EvidenceDraft = {
  type: 'project', title: 'Campus portal', description: 'Built a registration form.', skills: ['React'],
}

const coursework: EvidenceItem = {
  ...draft,
  id: 'coursework-1',
  type: 'coursework',
  title: 'Web programming assignment',
  url: 'https://example.com/coursework',
  addedAt: '2026-11-29T07:00:00.000Z',
}

describe('evidence draft validation', () => {
  it.each([undefined, '', '   '])('accepts an omitted or empty URL (%s)', (url) => {
    expect(evidenceDraftSchema.parse({ ...draft, url }).url).toBeUndefined()
  })

  it.each(['http://example.com/evidence', 'https://example.com/evidence'])('accepts %s', (url) => {
    expect(evidenceDraftSchema.parse({ ...draft, url: ` ${url} ` }).url).toBe(url)
    expect(getHttpEvidenceUrl(url)).toBe(url)
  })

  it.each(['not a url', '/relative', 'ftp://example.com/file', 'javascript:alert(1)'])(
    'rejects %s with a URL field error',
    (url) => {
      const result = evidenceDraftSchema.safeParse({ ...draft, url })

      expect(result).toMatchObject({ success: false, error: { issues: [{
        path: ['url'], message: 'Enter a valid HTTP or HTTPS URL.',
      }] } })
      expect(getHttpEvidenceUrl(url)).toBeUndefined()
    },
  )

  it('returns field-specific validation for blank required text and trims valid text', () => {
    expect(evidenceDraftSchema.safeParse({ ...draft, title: ' ', description: '\n' })).toMatchObject({
      success: false,
      error: { issues: [
        { path: ['title'], message: 'Enter a title.' },
        { path: ['description'], message: 'Enter a description.' },
      ] },
    })
    expect(evidenceDraftSchema.parse({ ...draft, title: ` ${draft.title} `, description: ` ${draft.description} ` }))
      .toEqual(draft)
  })

  it('deduplicates skill aliases, skips blank inputs, and preserves chip labels', () => {
    const skills = ['React']

    expect(addEvidenceSkill(skills, '  ReactJS  ')).toBe(skills)
    expect(addEvidenceSkill(skills, ' ')).toBe(skills)
    expect(addEvidenceSkill(skills, '  TypeScript  ')).toEqual(['React', 'TypeScript'])
  })
})

describe('EvidenceForm static render', () => {
  it('renders labeled fields and the removable prefilled skill', () => {
    const onSubmit = vi.fn()
    const markup = renderToStaticMarkup(<EvidenceForm prefillSkill="  React  " onSubmit={onSubmit} />)
    const idsByLabel = new Map(Array.from(markup.matchAll(/<label for="([^"]+)"[^>]*>([^<]+)<\/label>/g),
      ([, id, text]) => [text, id]))

    for (const label of ['Evidence type', 'Title', 'Description', 'URL (optional)', 'Skills']) {
      const id = idsByLabel.get(label)
      expect(id).toBeDefined()
      expect(markup).toContain(`id="${id}"`)
    }
    expect(markup).toContain('value="coursework"')
    expect(markup).toContain('aria-label="Remove skill React"')
    expect(markup).not.toContain('Coursework alone counts as partial support')
    expect(onSubmit).not.toHaveBeenCalled()
  })
})

describe('EvidenceList static render', () => {
  it('renders coursework with a formatted link and explains the badge’s scope', () => {
    const markup = renderToStaticMarkup(<EvidenceList evidence={[coursework]} onRemove={vi.fn()} />)

    expect(markup).toContain('Web programming assignment')
    expect(markup).toContain('Coursework')
    expect(markup).toContain('Built a registration form.')
    expect(markup).toContain('>React</li>')
    expect(markup).toContain('Has public link')
    expect(markup).toContain('Link badges reflect the format of user-provided URLs only.')
    expect(markup).toContain('href="https://example.com/coursework"')
    expect(markup).toContain('target="_blank" rel="noopener noreferrer"')
    expect(markup).toContain('aria-label="Remove Web programming assignment"')
    expect(markup).not.toMatch(/verified|access checked/i)
  })

  it.each([undefined, 'not a url', 'javascript:alert(1)'])('shows No link without an anchor for %s', (url) => {
    const item: EvidenceItem = { ...coursework, type: 'project', url }
    const markup = renderToStaticMarkup(<EvidenceList evidence={[item]} onRemove={vi.fn()} />)

    expect(markup).toContain('No link')
    expect(markup).not.toMatch(/<a\b|Has public link/)
  })

  it('renders the empty state', () => {
    const markup = renderToStaticMarkup(<EvidenceList evidence={[]} onRemove={vi.fn()} />)

    expect(markup).toContain('No evidence added yet.')
    expect(markup).not.toContain('<button')
  })
})

it('keeps linked coursework partial in the assessment engine', () => {
  const now = new Date('2026-11-29T07:00:00.000Z')
  const [opportunity] = createSampleOpportunities(now)
  const requirement = opportunity.requirementItems.find(({ criterion }) => criterion.kind === 'skill' && criterion.skill === 'React')
  const profile = { ...SAMPLE_STUDENT_PROFILE, evidence: [coursework] }
  const { results } = assessOpportunity({ opportunity, profile, now })

  expect(results.find(({ requirementId }) => requirementId === requirement?.id)).toMatchObject({
    status: 'partial', evidenceIds: [coursework.id],
  })
})
