/** Canonical skill alias groups; the first item in each group serves as the group key. */
export const SKILL_ALIAS_GROUPS: readonly (readonly string[])[] = [
  ['react', 'react.js', 'reactjs'],
  ['node.js', 'nodejs', 'node'],
  ['typescript', 'ts'],
  ['javascript', 'js'],
  ['tailwind css', 'tailwind', 'tailwindcss'],
  ['postgresql', 'postgres'],
  ['rest api', 'rest', 'restful api'],
  ['testing (vitest/jest)', 'vitest', 'jest', 'react testing library', 'unit testing'],
  ['team communication', 'communication', 'teamwork'],
  ['problem solving', 'problem-solving'],
]

/** Normalizes a skill label for deterministic comparison (lowercase, trimmed, single spaces). */
export function normalizeSkill(input: string): string {
  return input.trim().toLowerCase().replace(/\s+/g, ' ')
}

const ALIAS_TO_CANONICAL = new Map<string, string>()

for (const group of SKILL_ALIAS_GROUPS) {
  const canonical = normalizeSkill(group[0])
  for (const alias of group) {
    ALIAS_TO_CANONICAL.set(normalizeSkill(alias), canonical)
  }
}

/**
 * Checks whether two skill names refer to the same canonical skill or belong to the same alias group.
 * Substring matching is intentionally avoided so distinct technologies (e.g. Java vs JavaScript) never match.
 */
export function skillsMatch(a: string, b: string): boolean {
  const normA = normalizeSkill(a)
  const normB = normalizeSkill(b)
  if (!normA || !normB) return false

  const canonicalA = ALIAS_TO_CANONICAL.get(normA) ?? normA
  const canonicalB = ALIAS_TO_CANONICAL.get(normB) ?? normB
  return canonicalA === canonicalB
}
