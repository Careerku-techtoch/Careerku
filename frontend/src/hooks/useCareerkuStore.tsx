import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import {
  DEFAULT_STUDENT_PROFILE,
  loadJson,
  MOCK_OPPORTUNITIES,
  saveJson,
} from '@/services'
import type {
  EnrichedOpportunity,
  ExperienceItem,
  StudentProfile,
  ToastMessage,
} from '@/types'
import { evaluateOpportunityMatch } from '@/utils'
import {
  CareerkuContext,
  type CareerkuContextValue,
  type ThemeMode,
} from './careerkuContext'
import { legacyProfileSchema, legacyThemeSchema } from './legacyStorageSchemas'

const PROFILE_STORAGE_KEY = 'careerku_profile_v2'
const THEME_STORAGE_KEY = 'careerku_theme_v1'

export function CareerkuProvider({ children }: { children: ReactNode }) {
  const [profile, setProfile] = useState<StudentProfile>(() =>
    loadJson(PROFILE_STORAGE_KEY, legacyProfileSchema, DEFAULT_STUDENT_PROFILE),
  )
  const [theme, setThemeState] = useState<ThemeMode>(() =>
    loadJson(THEME_STORAGE_KEY, legacyThemeSchema, 'light'),
  )
  const [selectedOpportunityId, setSelectedOpportunityId] = useState<string | null>(null)
  const [toast, setToast] = useState<ToastMessage | null>(null)
  const toastTimerRef = useRef<number | null>(null)

  useEffect(() => {
    const root = document.documentElement
    if (theme === 'dark') {
      root.classList.add('dark')
    } else {
      root.classList.remove('dark')
    }
    saveJson(THEME_STORAGE_KEY, theme)
  }, [theme])

  useEffect(() => {
    saveJson(PROFILE_STORAGE_KEY, profile)
  }, [profile])

  const dismissToast = useCallback(() => {
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current)
      toastTimerRef.current = null
    }
    setToast(null)
  }, [])

  const showToast = useCallback(
    (title: string, description?: string, tone: 'success' | 'info' = 'success') => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current)
      }
      setToast({
        id: `${Date.now()}`,
        title,
        description,
        tone,
      })
      toastTimerRef.current = window.setTimeout(() => {
        setToast(null)
        toastTimerRef.current = null
      }, 3600)
    },
    [],
  )

  const opportunities = useMemo<EnrichedOpportunity[]>(() => {
    return MOCK_OPPORTUNITIES.map((opportunity) => ({
      ...opportunity,
      match: evaluateOpportunityMatch(opportunity, profile),
    }))
  }, [profile])

  const selectedOpportunity = useMemo(
    () => opportunities.find((item) => item.id === selectedOpportunityId) ?? null,
    [opportunities, selectedOpportunityId],
  )

  const updateProfile = useCallback(
    (updater: Partial<StudentProfile>) => {
      setProfile((prev) => ({ ...prev, ...updater }))
      showToast('Profile updated', 'Opportunity match scores have been recalculated.')
    },
    [showToast],
  )

  const addSkill = useCallback(
    (skill: string) => {
      const cleaned = skill.trim()
      if (!cleaned) return
      setProfile((prev) => {
        const exists = prev.skills.some(
          (item) => item.toLowerCase() === cleaned.toLowerCase(),
        )
        if (exists) return prev
        return { ...prev, skills: [...prev.skills, cleaned] }
      })
      showToast('Skill added', `"${cleaned}" is now included in your Match Score.`)
    },
    [showToast],
  )

  const removeSkill = useCallback((skill: string) => {
    setProfile((prev) => ({
      ...prev,
      skills: prev.skills.filter((item) => item.toLowerCase() !== skill.toLowerCase()),
    }))
  }, [])

  const addExperience = useCallback(
    (exp: Omit<ExperienceItem, 'id'>) => {
      setProfile((prev) => ({
        ...prev,
        experiences: [
          { ...exp, id: `exp-${Date.now()}` },
          ...prev.experiences,
        ],
      }))
      showToast('Experience added', `${exp.role} at ${exp.organization}`)
    },
    [showToast],
  )

  const removeExperience = useCallback((id: string) => {
    setProfile((prev) => ({
      ...prev,
      experiences: prev.experiences.filter((item) => item.id !== id),
    }))
  }, [])

  const openOpportunityDetail = useCallback((opportunityId: string) => {
    setSelectedOpportunityId(opportunityId)
  }, [])

  const closeOpportunityDetail = useCallback(() => {
    setSelectedOpportunityId(null)
  }, [])

  const setTheme = useCallback((mode: ThemeMode) => {
    setThemeState(mode)
  }, [])

  const resetDemoData = useCallback(() => {
    setProfile(DEFAULT_STUDENT_PROFILE)
    showToast('Demo data reset', 'Profile restored to default values.', 'info')
  }, [showToast])

  const value = useMemo<CareerkuContextValue>(
    () => ({
      profile,
      updateProfile,
      addSkill,
      removeSkill,
      addExperience,
      removeExperience,
      opportunities,
      selectedOpportunity,
      openOpportunityDetail,
      closeOpportunityDetail,
      theme,
      setTheme,
      toast,
      showToast,
      dismissToast,
      resetDemoData,
    }),
    [
      profile,
      updateProfile,
      addSkill,
      removeSkill,
      addExperience,
      removeExperience,
      opportunities,
      selectedOpportunity,
      openOpportunityDetail,
      closeOpportunityDetail,
      theme,
      setTheme,
      toast,
      showToast,
      dismissToast,
      resetDemoData,
    ],
  )

  return <CareerkuContext.Provider value={value}>{children}</CareerkuContext.Provider>
}
