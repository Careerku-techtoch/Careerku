import { normalizeSkill } from '@/domain/skills'
import type {
  CuratedGuidance,
  Opportunity,
  PortfolioProjectIdea,
  RequirementItem,
  StudentProfile,
} from '@/domain/types'

export const SAMPLE_STUDENT_PROFILE: StudentProfile = {
  name: 'Sample Student',
  email: 'sample.student@example.edu',
  university: 'Sample University',
  major: 'Computer Science',
  semester: 5,
  gpa: 3.62,
  isSample: true,
  claimedSkills: [
    'React',
    'TypeScript',
    'Tailwind CSS',
    'Node.js',
    'SQL',
    'Git',
    'REST API',
    'Problem Solving',
    'Team Communication',
  ],
  interests: ['Frontend Engineering', 'Product Development', 'AI Applications'],
  evidence: [
    {
      id: 'sample-experience-student-association',
      type: 'experience',
      title: 'Technology Division Staff, Computer Science Student Association',
      description:
        'Built the campus event portal and registration workflow using React, TypeScript, and an Express.js REST API.',
      skills: ['React', 'TypeScript', 'REST API'],
      addedAt: '2026-11-01T00:00:00.000Z',
    },
    {
      id: 'sample-experience-web-lab',
      type: 'experience',
      title: 'Web Programming Lab Assistant, Software Engineering Laboratory',
      description: 'Mentored students on responsive web apps and conducted weekly code reviews.',
      skills: ['Team Communication'],
      addedAt: '2026-11-02T00:00:00.000Z',
    },
    {
      id: 'sample-project-campus-portal',
      type: 'project',
      title: 'Campus Event Portal (Sample)',
      description: 'Illustrative registration interface built with React and TypeScript.',
      url: 'https://example.com/sample/campus-event-portal',
      skills: ['React', 'TypeScript'],
      addedAt: '2026-11-03T00:00:00.000Z',
    },
  ],
}

export const SUGGESTED_SKILLS: string[] = [
  'Next.js',
  'Docker',
  'Python',
  'PostgreSQL',
  'Testing (Vitest/Jest)',
  'Figma',
  'Go',
  'Redis',
  'Data Visualization',
  'Machine Learning',
  'Product Thinking',
  'Public Speaking',
  'Leadership',
  'System Design',
]

interface LegacyRequirements {
  minGpa: number
  minSemester: number
  maxSemester?: number
  allowedMajors: string[]
  technicalSkills: string[]
  softSkills: string[]
  otherRequirements: string[]
}

interface LegacyGuidance {
  prioritySkills: { skill: string; reason: string; resourceHint: string }[]
  portfolioIdeas: PortfolioProjectIdea[]
}

type SampleInternship = Pick<
  Opportunity,
  | 'id'
  | 'title'
  | 'organization'
  | 'orgInitials'
  | 'orgAccent'
  | 'typeLabel'
  | 'workMode'
  | 'location'
  | 'summary'
  | 'description'
  | 'benefitLabel'
> & {
  deadlineInDays: number
  requirements: LegacyRequirements
  aiImprovementMeta: LegacyGuidance
}

const sampleInternships: SampleInternship[] = [
  {
    id: 'sample-frontend-intern',
    title: 'Software Engineer Intern (Frontend)',
    organization: 'Meranti Interface Studio (Sample)',
    orgInitials: 'MI',
    orgAccent: '#2d6b4e',
    typeLabel: 'Internship • Hybrid',
    workMode: 'Hybrid',
    location: 'South Jakarta',
    summary:
      'Build fintech web interfaces with React, TypeScript, and modern accessibility standards.',
    description:
      'A 6-month internship on a web platform team. Work with product designers and backend engineers to build merchant dashboard features, improve rendering performance, and write unit tests.',
    deadlineInDays: 16,
    benefitLabel: 'Paid Stipend + Academic Credit Conversion',
    requirements: {
      minGpa: 3.2,
      minSemester: 5,
      maxSemester: 8,
      allowedMajors: ['Computer Science', 'Informatics', 'Information Systems'],
      technicalSkills: [
        'React',
        'TypeScript',
        'Tailwind CSS',
        'REST API',
        'Git',
        'Testing (Vitest/Jest)',
      ],
      softSkills: ['Team Communication', 'Problem Solving'],
      otherRequirements: [
        'Active undergraduate (S1) student, minimum semester 5',
        'Available for a 5–6 month hybrid internship in Jakarta',
        'Active GitHub portfolio showcasing web projects',
      ],
    },
    aiImprovementMeta: {
      prioritySkills: [
        {
          skill: 'Testing (Vitest/Jest)',
          reason:
            'Large engineering teams require unit and component test coverage before merging production PRs.',
          resourceHint:
            'Practice React Testing Library + Vitest to test user interactions, forms, and API mocks.',
        },
        {
          skill: 'Next.js',
          reason:
            'Strong bonus for understanding SSR, caching strategies, and Core Web Vitals optimization.',
          resourceHint: 'Explore App Router patterns and client/server component boundaries.',
        },
      ],
      portfolioIdeas: [
        {
          id: 'sample-project-merchant-analytics',
          title: 'Merchant Analytics Dashboard with 80%+ Test Coverage',
          description:
            'Build a mini merchant transaction dashboard with React, TypeScript, and Zod validation, backed by a Vitest suite covering filters, search, and error states.',
          estimatedDuration: '1–2 Weeks',
          targetSkills: ['Testing (Vitest/Jest)', 'TypeScript', 'React'],
          deliverable: 'GitHub repo with passing CI workflow + live Vercel deployment.',
        },
      ],
    },
  },
  {
    id: 'sample-product-intern',
    title: 'Product Management Intern',
    organization: 'Lentera Route Studio (Sample)',
    orgInitials: 'LR',
    orgAccent: '#366882',
    typeLabel: 'Internship • Hybrid',
    workMode: 'Hybrid',
    location: 'BSD, Tangerang',
    summary:
      'Support user research, PRD drafting, SQL funnel analysis, and cross-functional sprint coordination.',
    description:
      'Work with an accommodation product team to analyze user behavior, frame A/B experiment hypotheses, and coordinate with engineering and design.',
    deadlineInDays: 9,
    benefitLabel: 'Paid Internship + PM Mentorship',
    requirements: {
      minGpa: 3.3,
      minSemester: 5,
      maxSemester: 8,
      allowedMajors: ['All Majors'],
      technicalSkills: ['SQL', 'Product Thinking', 'Figma', 'Data Visualization'],
      softSkills: ['Team Communication', 'Problem Solving', 'Leadership'],
      otherRequirements: [
        'Undergraduate student in semesters 5–8 from any major',
        'Comfortable writing structured specs and presenting data insights',
      ],
    },
    aiImprovementMeta: {
      prioritySkills: [
        {
          skill: 'Product Thinking',
          reason:
            'PM interviews evaluate how you prioritize user pain points using frameworks like RICE or ICE.',
          resourceHint: 'Practice writing a crisp 1-page PRD and defining North Star Metrics.',
        },
        {
          skill: 'Figma',
          reason:
            'Used to communicate user flows and low-fidelity wireframes before handing off to designers.',
          resourceHint: 'Design a 4–5 screen wireframe flow for a student travel feature.',
        },
        {
          skill: 'Data Visualization',
          reason:
            'Helps translate SQL query outputs into clear business insights for stakeholders.',
          resourceHint: 'Build a simple conversion funnel dashboard in Looker Studio or Metabase.',
        },
      ],
      portfolioIdeas: [
        {
          id: 'sample-project-budget-stays',
          title: 'Product Teardown & Mini-PRD: Student Budget Stay Discovery',
          description:
            'Audit the budget accommodation search experience, wireframe an improved flow in Figma, and define A/B test metrics and projected conversion impact.',
          estimatedDuration: '1 Week',
          targetSkills: ['Product Thinking', 'Figma', 'Data Visualization'],
          deliverable: 'PDF/Notion product case study + interactive Figma prototype link.',
        },
      ],
    },
  },
  {
    id: 'sample-data-intern',
    title: 'Data Analyst & BI Intern',
    organization: 'Teras Metric Workshop (Sample)',
    orgInitials: 'TM',
    orgAccent: '#26496b',
    typeLabel: 'Internship • On-site',
    workMode: 'On-site',
    location: 'Central Jakarta',
    summary:
      'Process digital banking datasets with SQL and Python and build reporting dashboards.',
    description:
      'Help a data analytics team clean transaction datasets, automate reporting queries, and visualize digital banking adoption trends.',
    deadlineInDays: 21,
    benefitLabel: 'Monthly Allowance + Internship Certificate',
    requirements: {
      minGpa: 3.25,
      minSemester: 5,
      maxSemester: 8,
      allowedMajors: [
        'Computer Science',
        'Statistics',
        'Mathematics',
        'Information Systems',
        'Industrial Engineering',
      ],
      technicalSkills: ['SQL', 'Python', 'Data Visualization', 'PostgreSQL'],
      softSkills: ['Problem Solving', 'Team Communication'],
      otherRequirements: [
        'Proficient in SQL joins, window functions, and aggregations',
        'Familiar with BI tools (Tableau, Power BI, or Looker Studio)',
      ],
    },
    aiImprovementMeta: {
      prioritySkills: [
        {
          skill: 'Python',
          reason:
            'Core tool for data cleaning (pandas/numpy) and automating recurring analytical pipelines.',
          resourceHint:
            'Run a cohort & churn analysis notebook on a public Kaggle financial dataset.',
        },
        {
          skill: 'Data Visualization',
          reason:
            'Primary deliverable of BI interns is turning query outputs into clear executive dashboards.',
          resourceHint:
            'Connect a PostgreSQL dataset to Looker Studio or Power BI and track 5 key KPIs.',
        },
      ],
      portfolioIdeas: [
        {
          id: 'sample-project-wallet-retention',
          title: 'Digital Wallet Retention & Cohort Dashboard',
          description:
            'Use PostgreSQL and Python to compute monthly user retention on synthetic transaction records, then publish key business insights as an interactive dashboard.',
          estimatedDuration: '10 Days',
          targetSkills: ['Python', 'PostgreSQL', 'Data Visualization'],
          deliverable: 'GitHub Jupyter Notebook + public interactive dashboard link.',
        },
      ],
    },
  },
  {
    id: 'sample-backend-intern',
    title: 'Backend Cloud Engineer Intern',
    organization: 'Bayu Queue Systems (Sample)',
    orgInitials: 'BQ',
    orgAccent: '#3d7453',
    typeLabel: 'Internship • Hybrid',
    workMode: 'Hybrid',
    location: 'South Jakarta',
    summary: 'Design low-latency microservices using Go, Redis, PostgreSQL, and Docker containers.',
    description:
      'Learn distributed systems engineering by building API endpoints, Redis caching layers, and observability pipelines for a sample commerce platform.',
    deadlineInDays: 29,
    benefitLabel: 'Paid Internship',
    requirements: {
      minGpa: 3.3,
      minSemester: 6,
      maxSemester: 8,
      allowedMajors: ['Computer Science', 'Informatics', 'Electrical Engineering'],
      technicalSkills: ['Go', 'Docker', 'Redis', 'PostgreSQL', 'System Design', 'REST API'],
      softSkills: ['Problem Solving', 'Team Communication'],
      otherRequirements: [
        'Preferred semester 6 and above',
        'Solid grasp of concurrency, caching, and relational database indexing',
      ],
    },
    aiImprovementMeta: {
      prioritySkills: [
        {
          skill: 'Docker',
          reason:
            'Essential for reproducible local development and containerized microservice deployments.',
          resourceHint:
            'Write a Dockerfile and docker-compose setup running an API + PostgreSQL + Redis.',
        },
        {
          skill: 'Go',
          reason: 'The sample role uses Go to build concurrent backend services.',
          resourceHint: 'Build a lightweight CRUD REST API with Go (Gin or Fiber) and goroutines.',
        },
        {
          skill: 'Redis',
          reason: 'Core layer for response caching and rate limiting under traffic spikes.',
          resourceHint: 'Implement a cache-aside pattern and sliding-window rate limiter.',
        },
      ],
      portfolioIdeas: [
        {
          id: 'sample-project-inventory-api',
          title: 'Flash-Sale Inventory API with Go, Redis Rate Limiter & Docker',
          description:
            'Build a traffic-resilient stock API in Go backed by PostgreSQL persistence, Redis caching/rate limiting, and Docker Compose orchestration.',
          estimatedDuration: '2–3 Weeks',
          targetSkills: ['Go', 'Docker', 'Redis', 'PostgreSQL', 'System Design'],
          deliverable: 'GitHub repo + architecture diagram + k6 load-test summary.',
        },
      ],
    },
  },
]

function buildRequirementItems(opportunityId: string, legacy: LegacyRequirements): RequirementItem[] {
  const {
    minGpa,
    minSemester,
    maxSemester,
    allowedMajors,
    technicalSkills,
    softSkills,
    otherRequirements,
  } = legacy
  const semesterLabel = maxSemester === undefined
    ? `Semester ${minSemester} or above`
    : `Semester ${minSemester}–${maxSemester}`

  function requirement(
    key: string,
    dimension: RequirementItem['dimension'],
    label: string,
    criterion: RequirementItem['criterion'],
    importance: RequirementItem['importance'] = 'required',
  ): RequirementItem {
    return {
      id: `${opportunityId}:${key}`,
      dimension,
      label,
      criterion,
      importance,
      sourceText: null,
      needsVerification: false,
    }
  }

  // Keep IDs independent of the deadline and array position for snapshots and reassessment.
  return [
    requirement('min-gpa', 'formal', `Minimum GPA of ${minGpa.toFixed(2)}`, {
      kind: 'min_gpa',
      value: minGpa,
    }),
    requirement('semester-range', 'formal', semesterLabel, {
      kind: 'semester_range',
      min: minSemester,
      ...(maxSemester === undefined ? {} : { max: maxSemester }),
    }),
    requirement('major-in', 'formal', `Eligible majors: ${allowedMajors.join(', ')}`, {
      kind: 'major_in',
      allowed: [...allowedMajors],
    }),
    ...technicalSkills.map((skill) =>
      requirement(`technical:${encodeURIComponent(normalizeSkill(skill))}`, 'competency', skill, {
        kind: 'skill',
        skill,
        skillKind: 'technical',
      }),
    ),
    ...softSkills.map((skill) =>
      requirement(`soft:${encodeURIComponent(normalizeSkill(skill))}`, 'competency', skill, {
        kind: 'skill',
        skill,
        skillKind: 'soft',
      }),
    ),
    ...otherRequirements.map((label) =>
      requirement(
        `other:${encodeURIComponent(normalizeSkill(label))}`,
        'other',
        label,
        { kind: 'free_text' },
        label.startsWith('Preferred ') ? 'preferred' : 'required',
      ),
    ),
  ]
}

function buildCuratedGuidance({ prioritySkills, portfolioIdeas }: LegacyGuidance): CuratedGuidance {
  return {
    bySkill: Object.fromEntries(
      prioritySkills.map(({ skill, reason, resourceHint }) => [
        normalizeSkill(skill),
        { why: reason, hint: resourceHint },
      ]),
    ),
    portfolioIdeas: portfolioIdeas.map((idea) => ({ ...idea, targetSkills: [...idea.targetSkills] })),
  }
}

function daysFromNow(days: number, now: Date): string {
  const deadline = new Date(now)
  deadline.setDate(deadline.getDate() + days)
  const year = String(deadline.getFullYear()).padStart(4, '0')
  const month = String(deadline.getMonth() + 1).padStart(2, '0')
  const day = String(deadline.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function createSampleOpportunities(now = new Date()): Opportunity[] {
  return sampleInternships.map(({ deadlineInDays, requirements, aiImprovementMeta, ...details }) => ({
    ...details,
    category: 'internship',
    deadline: daysFromNow(deadlineInDays, now),
    sourceUrl: null,
    sourceName: 'Illustrative sample',
    origin: 'sample',
    extractedAt: null,
    sourceText: null,
    requirementItems: buildRequirementItems(details.id, requirements),
    curatedGuidance: buildCuratedGuidance(aiImprovementMeta),
  }))
}

export const SAMPLE_OPPORTUNITIES = /* @__PURE__ */ createSampleOpportunities()
