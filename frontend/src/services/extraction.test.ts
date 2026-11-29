import { describe, expect, it } from 'vitest'
import { parseEnv } from '@/utils/env'
import {
  ExtractionError,
  extractOpportunity,
  flagUngroundedRequirements,
} from './extraction'
import { EXTRACTION_FIXTURES } from './extractionFixtures'

describe('parseEnv', () => {
  it('defaults VITE_EXTRACTION_MODE to fixture when backend vars are absent', () => {
    const parsed = parseEnv({})
    expect(parsed).toEqual({
      VITE_API_BASE_URL: 'http://localhost:5000/api',
      VITE_APP_NAME: 'Careerku',
      VITE_EXTRACTION_MODE: 'fixture',
    })
  })

  it('accepts explicit live mode and falls back safely on invalid mode', () => {
    expect(parseEnv({ VITE_EXTRACTION_MODE: 'live' }).VITE_EXTRACTION_MODE).toBe('live')
    expect(parseEnv({ VITE_EXTRACTION_MODE: 'invalid-mode' }).VITE_EXTRACTION_MODE).toBe('fixture')
  })
})

describe('flagUngroundedRequirements', () => {
  it('assigns client req-i IDs and flags null or non-matching sourceText as needsVerification', () => {
    const result = flagUngroundedRequirements(
      {
        requirementItems: [
          {
            dimension: 'formal',
            label: 'Minimum GPA 3.20',
            importance: 'required',
            criterion: { kind: 'min_gpa', value: 3.2 },
            sourceText: 'minimum   gpa 3.20 on a 4.00 scale.',
            needsVerification: false,
          },
          {
            dimension: 'competency',
            label: 'Docker',
            importance: 'preferred',
            criterion: { kind: 'skill', skill: 'Docker', skillKind: 'technical' },
            sourceText: 'Experience with Kubernetes and Docker Swarm.',
            needsVerification: false,
          },
          {
            dimension: 'competency',
            label: 'TypeScript',
            importance: 'required',
            criterion: { kind: 'skill', skill: 'TypeScript', skillKind: 'technical' },
            sourceText: null,
            needsVerification: false,
          },
          {
            dimension: 'formal',
            label: 'Minimum Semester 5',
            importance: 'required',
            criterion: { kind: 'semester_range', min: 5 },
            sourceText: 'Active student in semester 5.',
            needsVerification: true,
          },
        ],
      },
      'Minimum GPA 3.20 on a 4.00 scale.\nActive student in semester 5.',
    )

    expect(result.map((item) => item.id)).toEqual(['req-0', 'req-1', 'req-2', 'req-3'])
    expect(result[0].needsVerification).toBe(false)
    expect(result[1].needsVerification).toBe(true)
    expect(result[2].needsVerification).toBe(true)
    expect(result[3].needsVerification).toBe(true)
  })
})

describe('extractOpportunity', () => {
  it('returns fixture origin and validated requirements in fixture mode', async () => {
    const fixture = EXTRACTION_FIXTURES[0]
    const result = await extractOpportunity(
      { text: fixture.sampleText, sourceUrl: 'https://example.edu/internships/sagara' },
      { mode: 'fixture', fixtureIndex: 0 },
    )

    expect(result.origin).toBe('fixture')
    expect(result.organization).toBe('Sagara Digital (Sample)')
    expect(result.sourceUrl).toBe('https://example.edu/internships/sagara')
    expect(result.requirementItems[0].id).toBe('req-0')
    expect(result.requirementItems.every((item) => item.needsVerification === false)).toBe(true)
  })

  it('flags ungrounded fixture requirements when pasted input differs from fixture quotes', async () => {
    const result = await extractOpportunity(
      { text: 'Custom unrelated internship text pasted by student.' },
      { mode: 'fixture', fixtureIndex: 1 },
    )

    expect(result.origin).toBe('fixture')
    expect(result.organization).toBe('Lembah Data Labs (Sample)')
    expect(result.requirementItems.every((item) => item.needsVerification === true)).toBe(true)
  })

  it('rejects empty input with ExtractionError', async () => {
    await expect(extractOpportunity({ text: '   ' }, { mode: 'fixture' })).rejects.toThrow(
      ExtractionError,
    )
  })

  it('posts only posting input without student profile and validates response in live mode', async () => {
    let capturedUrl = ''
    let capturedBody: Record<string, unknown> = {}
    let capturedTimeout = 0

    const validPayload = EXTRACTION_FIXTURES[0].payload
    const result = await extractOpportunity(
      {
        text: EXTRACTION_FIXTURES[0].sampleText,
        sourceUrl: 'https://careers.example.edu/fe',
      },
      {
        mode: 'live',
        post: async (url, body, config) => {
          capturedUrl = url
          capturedBody = body
          capturedTimeout = config.timeout
          return { data: validPayload }
        },
      },
    )

    expect(capturedUrl).toBe('/extract')
    expect(capturedTimeout).toBe(60_000)
    expect(Object.keys(capturedBody).sort()).toEqual(['sourceUrl', 'text'])
    expect(result.origin).toBe('extracted')
    expect(result.extractedAt).toBe(validPayload.meta.extractedAt)
    expect(result.requirementItems.map((r) => r.id)).toEqual(
      validPayload.data.requirementItems.map((_, i) => `req-${i}`),
    )
  })

  it('throws controlled ExtractionError when live server returns invalid payload (Z1)', async () => {
    await expect(
      extractOpportunity(
        { text: 'Minimum GPA 3.0' },
        {
          mode: 'live',
          post: async () => ({
            data: {
              success: true,
              data: {
                title: 'Broken Payload',
                organization: 'Bad Corp',
                workMode: null,
                location: null,
                summary: 'Invalid',
                description: 'Missing requirementItems and invalid deadline',
                deadline: '31-12-2026',
                benefitLabel: null,
              },
              meta: {
                model: 'test',
                extractedAt: '2026-11-29T08:00:00.000Z',
                inputKind: 'text',
              },
            },
          }),
        },
      ),
    ).rejects.toThrow(ExtractionError)
  })

  it('throws controlled ExtractionError when live request rejects', async () => {
    await expect(
      extractOpportunity(
        { text: 'Minimum GPA 3.0' },
        {
          mode: 'live',
          post: async () => {
            throw new Error('Network Error')
          },
        },
      ),
    ).rejects.toThrow(ExtractionError)
  })
})
