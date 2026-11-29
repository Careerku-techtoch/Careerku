/** Canonical study program / major alias groups; the first entry acts as the group key. */
export const MAJOR_ALIAS_GROUPS: readonly (readonly string[])[] = [
  ['computer science', 'ilmu komputer'],
  ['informatics', 'informatika', 'teknik informatika'],
  ['information systems', 'sistem informasi'],
]

/** Wildcard strings that accept students from any major. */
export const MAJOR_WILDCARDS: readonly string[] = ['all majors', 'semua jurusan']

/** Normalizes a major string (trim, lowercase, collapse internal whitespace). */
export function normalizeMajor(input: string): string {
  return input.trim().toLowerCase().replace(/\s+/g, ' ')
}

const WILDCARD_SET = new Set(MAJOR_WILDCARDS.map(normalizeMajor))
const MAJOR_ALIAS_TO_CANONICAL = new Map<string, string>()

for (const group of MAJOR_ALIAS_GROUPS) {
  const canonical = normalizeMajor(group[0])
  for (const alias of group) {
    MAJOR_ALIAS_TO_CANONICAL.set(normalizeMajor(alias), canonical)
  }
}

/** Returns true if any allowed major entry is an open wildcard (e.g. "All Majors"). */
export function hasMajorWildcard(allowed: readonly string[]): boolean {
  return allowed.some((entry) => WILDCARD_SET.has(normalizeMajor(entry)))
}

/**
 * Checks whether a student major matches one of the allowed majors using canonical normalization
 * and explicit alias groups. Substring matching is never used.
 */
export function majorMatches(studentMajor: string, allowed: readonly string[]): boolean {
  if (hasMajorWildcard(allowed)) return true

  const normStudent = normalizeMajor(studentMajor)
  if (!normStudent) return false

  const studentCanonical = MAJOR_ALIAS_TO_CANONICAL.get(normStudent) ?? normStudent

  return allowed.some((entry) => {
    const normAllowed = normalizeMajor(entry)
    if (!normAllowed) return false
    const allowedCanonical = MAJOR_ALIAS_TO_CANONICAL.get(normAllowed) ?? normAllowed
    return studentCanonical === allowedCanonical
  })
}
