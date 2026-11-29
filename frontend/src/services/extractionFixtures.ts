import type { z } from 'zod'
import type { extractionPayloadSchema } from '@/domain/schemas'

export type ExtractionPayload = z.infer<typeof extractionPayloadSchema>

export interface ExtractionFixture {
  id: string
  label: string
  sampleText: string
  payload: ExtractionPayload
}

const FIXTURE_EXTRACTED_AT = '2026-11-29T08:00:00.000Z'

export const EXTRACTION_FIXTURES: readonly ExtractionFixture[] = [
  {
    id: 'fixture-sagara-fe',
    label: 'Sagara Digital (Sample) — Frontend Engineering Intern',
    sampleText: `Sagara Digital (Sample) — Frontend Engineering Intern
Location: Bandung • Hybrid • Deadline: 2026-12-28
Join our student web platform squad to build accessible TypeScript interfaces and reusable UI components.
Requirements:
- Minimum GPA 3.20 on a 4.00 scale.
- Active undergraduate student in semester 5 to 7.
- Majoring in Computer Science, Informatics, or Information Systems.
- Hands-on experience with React, TypeScript, and REST API integration.
- Comfortable writing automated component tests with Vitest or Jest (preferred).
- Clear written communication in a remote-friendly engineering team.`,
    payload: {
      success: true,
      data: {
        title: 'Frontend Engineering Intern (Sample)',
        organization: 'Sagara Digital (Sample)',
        location: 'Bandung',
        workMode: 'Hybrid',
        deadline: '2026-12-28',
        summary:
          'Build accessible TypeScript interfaces and reusable UI components with the web platform team.',
        description:
          'You will collaborate with product engineers to ship responsive web views, integrate REST endpoints, and maintain unit/component test coverage.',
        benefitLabel: 'Monthly internship allowance & engineering mentorship',
        requirementItems: [
          {
            dimension: 'formal',
            label: 'Minimum GPA 3.20',
            importance: 'required',
            criterion: { kind: 'min_gpa', value: 3.2 },
            sourceText: 'Minimum GPA 3.20 on a 4.00 scale.',
            needsVerification: false,
          },
          {
            dimension: 'formal',
            label: 'Active student in semester 5–7',
            importance: 'required',
            criterion: { kind: 'semester_range', min: 5, max: 7 },
            sourceText: 'Active undergraduate student in semester 5 to 7.',
            needsVerification: false,
          },
          {
            dimension: 'formal',
            label: 'Computer Science, Informatics, or Information Systems',
            importance: 'required',
            criterion: {
              kind: 'major_in',
              allowed: ['Computer Science', 'Informatics', 'Information Systems'],
            },
            sourceText: 'Majoring in Computer Science, Informatics, or Information Systems.',
            needsVerification: false,
          },
          {
            dimension: 'competency',
            label: 'React',
            importance: 'required',
            criterion: { kind: 'skill', skill: 'React', skillKind: 'technical' },
            sourceText: 'Hands-on experience with React, TypeScript, and REST API integration.',
            needsVerification: false,
          },
          {
            dimension: 'competency',
            label: 'TypeScript',
            importance: 'required',
            criterion: { kind: 'skill', skill: 'TypeScript', skillKind: 'technical' },
            sourceText: 'Hands-on experience with React, TypeScript, and REST API integration.',
            needsVerification: false,
          },
          {
            dimension: 'competency',
            label: 'Testing (Vitest/Jest)',
            importance: 'preferred',
            criterion: { kind: 'skill', skill: 'Testing (Vitest/Jest)', skillKind: 'technical' },
            sourceText: 'Comfortable writing automated component tests with Vitest or Jest (preferred).',
            needsVerification: false,
          },
          {
            dimension: 'other',
            label: 'Clear written communication in an engineering team',
            importance: 'required',
            criterion: { kind: 'free_text' },
            sourceText: 'Clear written communication in a remote-friendly engineering team.',
            needsVerification: false,
          },
        ],
      },
      meta: {
        model: 'fixture-sample-v1',
        extractedAt: FIXTURE_EXTRACTED_AT,
        inputKind: 'text',
      },
    },
  },
  {
    id: 'fixture-lembah-data',
    label: 'Lembah Data Labs (Sample) — Data Engineering Intern',
    sampleText: `Lembah Data Labs (Sample) — Data Engineering Intern
Location: Jakarta • Remote • Deadline: 2027-01-15
Work with clean SQL pipelines and Python ETL jobs for campus analytics dashboards.
Requirements:
- Cumulative GPA at least 3.00.
- Open to active students from semester 4 and above.
- Open to all majors.
- Solid foundation in SQL, Python, and Git version control.
- Familiarity with Docker containers is preferred.`,
    payload: {
      success: true,
      data: {
        title: 'Data Engineering Intern (Sample)',
        organization: 'Lembah Data Labs (Sample)',
        location: 'Jakarta',
        workMode: 'Remote',
        deadline: '2027-01-15',
        summary:
          'Maintain clean SQL pipelines and Python ETL workflows supporting campus analytics dashboards.',
        description:
          'Support ingestion scripts, schema checks, and reproducible ETL jobs alongside the data platform mentors.',
        benefitLabel: 'Remote stipend & dataset portfolio mentorship',
        requirementItems: [
          {
            dimension: 'formal',
            label: 'Minimum GPA 3.00',
            importance: 'required',
            criterion: { kind: 'min_gpa', value: 3.0 },
            sourceText: 'Cumulative GPA at least 3.00.',
            needsVerification: false,
          },
          {
            dimension: 'formal',
            label: 'Minimum Semester 4',
            importance: 'required',
            criterion: { kind: 'semester_range', min: 4 },
            sourceText: 'Open to active students from semester 4 and above.',
            needsVerification: false,
          },
          {
            dimension: 'formal',
            label: 'All Majors',
            importance: 'required',
            criterion: { kind: 'major_in', allowed: ['All Majors'] },
            sourceText: 'Open to all majors.',
            needsVerification: false,
          },
          {
            dimension: 'competency',
            label: 'SQL',
            importance: 'required',
            criterion: { kind: 'skill', skill: 'SQL', skillKind: 'technical' },
            sourceText: 'Solid foundation in SQL, Python, and Git version control.',
            needsVerification: false,
          },
          {
            dimension: 'competency',
            label: 'Python',
            importance: 'required',
            criterion: { kind: 'skill', skill: 'Python', skillKind: 'technical' },
            sourceText: 'Solid foundation in SQL, Python, and Git version control.',
            needsVerification: false,
          },
          {
            dimension: 'competency',
            label: 'Docker',
            importance: 'preferred',
            criterion: { kind: 'skill', skill: 'Docker', skillKind: 'technical' },
            sourceText: 'Familiarity with Docker containers is preferred.',
            needsVerification: false,
          },
        ],
      },
      meta: {
        model: 'fixture-sample-v1',
        extractedAt: FIXTURE_EXTRACTED_AT,
        inputKind: 'text',
      },
    },
  },
]
