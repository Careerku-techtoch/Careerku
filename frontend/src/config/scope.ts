export const ACTIVE_CATEGORIES = ['internship'] as const

export function isActiveCategory(category: string): boolean {
  return ACTIVE_CATEGORIES.some((activeCategory) => activeCategory === category)
}
