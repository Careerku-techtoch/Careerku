import axios from 'axios'
import { extractionPayloadSchema } from '@/domain/schemas'
import type { OpportunityOrigin, RequirementItem, WorkMode } from '@/domain/types'
import { env } from '@/utils'
import { apiClient } from './api'
import { EXTRACTION_FIXTURES, type ExtractionPayload } from './extractionFixtures'

export type ExtractionMode = 'live' | 'fixture'

export interface ExtractOpportunityInput {
  text?: string
  sourceUrl?: string
  imageBase64?: string
  imageMime?: 'image/png' | 'image/jpeg'
}

export interface ExtractionResult {
  origin: Extract<OpportunityOrigin, 'fixture' | 'extracted'>
  title: string
  organization: string
  location: string | null
  workMode: WorkMode | null
  deadline: string | null
  summary: string
  description: string
  benefitLabel: string | null
  sourceUrl: string | null
  sourceText: string | null
  extractedAt: string
  model: string
  inputKind: 'text' | 'image'
  requirementItems: RequirementItem[]
}

export interface ExtractOpportunityOptions {
  mode?: ExtractionMode
  fixtureIndex?: number
  post?: (
    url: string,
    body: Record<string, unknown>,
    config: { timeout: number },
  ) => Promise<{ data: unknown }>
}

const MAX_TEXT_LENGTH = 20_000
const EXTRACTION_TIMEOUT_MS = 60_000

/** Controlled error thrown when extraction input, network, or response payload fails validation. */
export class ExtractionError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'ExtractionError'
  }
}

function normalizeForGrounding(value: string): string {
  return value.trim().toLowerCase().replace(/\s+/g, ' ')
}

function sanitizeSourceUrl(raw?: string): string | null {
  if (!raw) return null
  const trimmed = raw.trim()
  if (!trimmed) return null
  try {
    const parsed = new URL(trimmed)
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.toString()
    }
    return null
  } catch {
    return null
  }
}

/**
 * Assigns deterministic client-side IDs (`req-${index}`) and checks whether each extracted
 * requirement's `sourceText` appears in `inputText` (ignoring case and repeated whitespace).
 * Any item with `sourceText === null` or an ungrounded quote is marked `needsVerification: true`.
 */
export function flagUngroundedRequirements(
  payload: Pick<ExtractionPayload['data'], 'requirementItems'>,
  inputText: string,
): RequirementItem[] {
  const normalizedInput = normalizeForGrounding(inputText)

  return payload.requirementItems.map((item, index) => {
    const quote = item.sourceText ? normalizeForGrounding(item.sourceText) : ''
    const isGrounded = quote.length > 0 && normalizedInput.length > 0 && normalizedInput.includes(quote)

    return {
      id: `req-${index}`,
      dimension: item.dimension,
      label: item.label,
      importance: item.importance,
      criterion: item.criterion,
      sourceText: item.sourceText,
      needsVerification: item.needsVerification || !isGrounded,
    }
  })
}

function toControlledExtractionError(error: unknown): ExtractionError {
  if (error instanceof ExtractionError) return error

  if (axios.isAxiosError(error)) {
    const serverMessage =
      typeof error.response?.data === 'object' &&
      error.response?.data !== null &&
      'message' in error.response.data &&
      typeof (error.response.data as { message?: unknown }).message === 'string'
        ? (error.response.data as { message: string }).message
        : null

    if (serverMessage) {
      return new ExtractionError(serverMessage)
    }

    if (error.code === 'ECONNABORTED') {
      return new ExtractionError(
        'Extraction request timed out after 60 seconds. Nothing was saved.',
      )
    }

    return new ExtractionError(
      'Unable to reach the extraction service. Check your connection or backend server. Nothing was saved.',
    )
  }

  return new ExtractionError('Extraction failed unexpectedly. Nothing was saved.')
}

function buildExtractionResult(
  parsed: ExtractionPayload,
  origin: Extract<OpportunityOrigin, 'fixture' | 'extracted'>,
  inputText: string,
  sourceUrl: string | null,
): ExtractionResult {
  const requirementItems = flagUngroundedRequirements(parsed.data, inputText)

  return {
    origin,
    title: parsed.data.title,
    organization: parsed.data.organization,
    location: parsed.data.location,
    workMode: parsed.data.workMode,
    deadline: parsed.data.deadline,
    summary: parsed.data.summary,
    description: parsed.data.description,
    benefitLabel: parsed.data.benefitLabel,
    sourceUrl,
    sourceText: inputText.trim() ? inputText.trim() : null,
    extractedAt: parsed.meta.extractedAt,
    model: parsed.meta.model,
    inputKind: parsed.meta.inputKind,
    requirementItems,
  }
}

/**
 * Extracts structured internship requirements from raw posting text (or image in live mode).
 * Runs deterministically in `fixture` mode by default or posts to `POST /extract` in `live` mode.
 * Never transmits student profile data.
 */
export async function extractOpportunity(
  input: ExtractOpportunityInput,
  options: ExtractOpportunityOptions = {},
): Promise<ExtractionResult> {
  const trimmedText = input.text?.trim() ?? ''
  const hasImage = Boolean(input.imageBase64 && input.imageMime)

  if (!trimmedText && !hasImage) {
    throw new ExtractionError('Paste the internship posting text before running extraction.')
  }

  if (trimmedText.length > MAX_TEXT_LENGTH) {
    throw new ExtractionError(
      `Posting text exceeds the ${MAX_TEXT_LENGTH.toLocaleString()} character limit.`,
    )
  }

  const mode = options.mode ?? env.VITE_EXTRACTION_MODE
  const cleanUrl = sanitizeSourceUrl(input.sourceUrl)

  if (mode === 'fixture') {
    const idx = Math.max(0, Math.min(EXTRACTION_FIXTURES.length - 1, options.fixtureIndex ?? 0))
    const fixture = EXTRACTION_FIXTURES[idx]
    const parsed = extractionPayloadSchema.parse(fixture.payload)
    const effectiveText = trimmedText || fixture.sampleText
    return buildExtractionResult(parsed, 'fixture', effectiveText, cleanUrl)
  }

  const body: Record<string, unknown> = {
    ...(trimmedText ? { text: trimmedText } : {}),
    ...(cleanUrl ? { sourceUrl: cleanUrl } : {}),
    ...(hasImage ? { imageBase64: input.imageBase64, imageMime: input.imageMime } : {}),
  }

  const post = options.post ?? apiClient.post.bind(apiClient)

  let rawResponse: unknown
  try {
    const response = await post('/extract', body, { timeout: EXTRACTION_TIMEOUT_MS })
    rawResponse = response.data
  } catch (error) {
    throw toControlledExtractionError(error)
  }

  const parsed = extractionPayloadSchema.safeParse(rawResponse)
  if (!parsed.success) {
    throw new ExtractionError(
      'The extraction service returned an invalid payload format. Nothing was saved.',
    )
  }

  return buildExtractionResult(parsed.data, 'extracted', trimmedText, cleanUrl)
}
