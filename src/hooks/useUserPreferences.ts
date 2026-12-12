import { useCallback, useEffect, useState } from 'react'
import { getUserProfile, updateUserProfile } from '../api/food'
import { useAuth } from '../contexts/AuthContext'
import { AUTH_BYPASS } from '../config/authMode'

export interface Preferences {
  name: string
  age: string
  weight: string
  height: string
  gender: string
  activityLevel: string
  dietaryPreference: string
  healthGoal: string
  goalPace?: string
  targetWeight?: string
  dailyCalorieGoal: string
  eatingHabit?: string
  dailyHabits?: string[]
  bmiStandard?: 'who' | 'asian' | string
  allergiesNotes: string
  conditions: string[]
}

const KEYS = {
  name: 'prefs_full_name',
  age: 'prefs_age',
  weight: 'prefs_weight',
  height: 'prefs_height',
  gender: 'prefs_gender',
  activityLevel: 'prefs_activity_level',
  dietaryPreference: 'prefs_dietary_preference',
  healthGoal: 'prefs_health_goal',
  goalPace: 'prefs_goal_pace',
  targetWeight: 'prefs_target_weight',
  dailyCalorieGoal: 'prefs_daily_calorie_goal',
  eatingHabit: 'prefs_eating_habit',
  dailyHabits: 'prefs_daily_habits',
  bmiStandard: 'prefs_bmi_standard',
  allergiesNotes: 'prefs_allergies_notes',
  conditions: 'prefs_health_conditions',
}

export type SaveResult = 'server' | 'local' | 'offline'

function readLocal(): Preferences {
  let conditions: string[] = []
  let dailyHabits: string[] = []
  try {
    conditions = JSON.parse(localStorage.getItem(KEYS.conditions) || '[]')
    if (!Array.isArray(conditions)) conditions = []
  } catch {
    conditions = []
  }
  try {
    dailyHabits = JSON.parse(localStorage.getItem(KEYS.dailyHabits) || '[]')
    if (!Array.isArray(dailyHabits)) dailyHabits = []
  } catch {
    dailyHabits = []
  }
  return {
    name: localStorage.getItem(KEYS.name) ?? '',
    age: localStorage.getItem(KEYS.age) ?? '',
    weight: localStorage.getItem(KEYS.weight) ?? '',
    height: localStorage.getItem(KEYS.height) ?? '',
    gender: localStorage.getItem(KEYS.gender) ?? '',
    activityLevel: localStorage.getItem(KEYS.activityLevel) ?? '',
    dietaryPreference: localStorage.getItem(KEYS.dietaryPreference) ?? '',
    healthGoal: localStorage.getItem(KEYS.healthGoal) ?? '',
    goalPace: localStorage.getItem(KEYS.goalPace) ?? 'steady',
    targetWeight: localStorage.getItem(KEYS.targetWeight) ?? '',
    dailyCalorieGoal: localStorage.getItem(KEYS.dailyCalorieGoal) ?? '',
    eatingHabit: localStorage.getItem(KEYS.eatingHabit) ?? 'balanced_3_meals',
    dailyHabits,
    bmiStandard: localStorage.getItem(KEYS.bmiStandard) ?? 'who',
    allergiesNotes: localStorage.getItem(KEYS.allergiesNotes) ?? '',
    conditions,
  }
}

function writeLocal(p: Preferences): void {
  localStorage.setItem(KEYS.name, p.name)
  localStorage.setItem(KEYS.age, p.age)
  localStorage.setItem(KEYS.weight, p.weight)
  localStorage.setItem(KEYS.height, p.height)
  localStorage.setItem(KEYS.gender, p.gender)
  localStorage.setItem(KEYS.activityLevel, p.activityLevel)
  localStorage.setItem(KEYS.dietaryPreference, p.dietaryPreference)
  localStorage.setItem(KEYS.healthGoal, p.healthGoal)
  if (p.goalPace !== undefined) localStorage.setItem(KEYS.goalPace, p.goalPace)
  if (p.targetWeight !== undefined) localStorage.setItem(KEYS.targetWeight, p.targetWeight)
  localStorage.setItem(KEYS.dailyCalorieGoal, p.dailyCalorieGoal)
  if (p.eatingHabit !== undefined) localStorage.setItem(KEYS.eatingHabit, p.eatingHabit)
  if (p.dailyHabits !== undefined) localStorage.setItem(KEYS.dailyHabits, JSON.stringify(p.dailyHabits))
  if (p.bmiStandard !== undefined) localStorage.setItem(KEYS.bmiStandard, p.bmiStandard)
  localStorage.setItem(KEYS.allergiesNotes, p.allergiesNotes)
  localStorage.setItem(KEYS.conditions, JSON.stringify(p.conditions))
}

/**
 * Single source of truth for user health preferences.
 * - Authenticated (real Firebase user): the backend /api/users/profile/ is
 *   authoritative; localStorage is kept as a fast mirror / offline fallback.
 * - Anonymous or dev-bypass: behaves offline-only via localStorage.
 */
export function useUserPreferences() {
  const { user } = useAuth()
  const serverBacked = !!user && !AUTH_BYPASS

  const [values, setValues] = useState<Preferences>(() => readLocal())
  // Render cached local values immediately (stale-while-revalidate) instead of blocking UI on network
  const [hydrating] = useState(false)

  useEffect(() => {
    if (!serverBacked) {
      setValues(readLocal())
      return
    }

    let active = true
    getUserProfile()
      .then((p) => {
        if (!active) return
        const next: Preferences = {
          name: p.full_name ?? '',
          age: p.age != null ? String(p.age) : '',
          weight: p.body_weight_kg != null ? String(p.body_weight_kg) : '',
          height: p.height_cm != null ? String(p.height_cm) : '',
          gender: p.gender ?? '',
          activityLevel: p.activity_level ?? '',
          dietaryPreference: p.dietary_preference ?? '',
          healthGoal: p.health_goal ?? '',
          goalPace: p.goal_pace || 'steady',
          targetWeight: p.target_weight_kg != null ? String(p.target_weight_kg) : '',
          dailyCalorieGoal: p.daily_calorie_goal != null ? String(p.daily_calorie_goal) : '',
          eatingHabit: p.eating_habit || 'balanced_3_meals',
          dailyHabits: Array.isArray(p.daily_habits) ? p.daily_habits : [],
          bmiStandard: p.bmi_standard || 'who',
          allergiesNotes: p.allergies_notes ?? '',
          conditions: p.health_conditions ?? [],
        }
        setValues(next)
        writeLocal(next)
      })
      .catch(() => {
        // Server unreachable: keep local mirror active without blocking
      })

    return () => {
      active = false
    }
  }, [serverBacked, user?.uid])

  const save = useCallback(
    async (next: Preferences): Promise<SaveResult> => {
      const merged: Preferences = {
        ...readLocal(),
        ...next,
      }
      // Always mirror to localStorage and in-memory state immediately (optimistic UI)
      writeLocal(merged)
      setValues(merged)

      if (!serverBacked) return 'local'

      const payload = {
        full_name: merged.name.trim(),
        age: merged.age ? Number(merged.age) : null,
        body_weight_kg: merged.weight ? Number(merged.weight) : null,
        height_cm: merged.height ? Number(merged.height) : null,
        gender: merged.gender,
        activity_level: merged.activityLevel,
        dietary_preference: merged.dietaryPreference,
        health_goal: merged.healthGoal,
        goal_pace: merged.goalPace ?? 'steady',
        target_weight_kg: merged.targetWeight ? Number(merged.targetWeight) : null,
        daily_calorie_goal: merged.dailyCalorieGoal ? Number(merged.dailyCalorieGoal) : null,
        eating_habit: merged.eatingHabit ?? 'balanced_3_meals',
        daily_habits: merged.dailyHabits ?? [],
        bmi_standard: merged.bmiStandard ?? 'who',
        allergies_notes: merged.allergiesNotes.trim(),
        health_conditions: merged.conditions,
      }

      // Background synchronization to server without blocking the UI
      void updateUserProfile(payload).catch((err) => {
        console.debug('Background profile sync notice:', err)
      })

      return 'server'
    },
    [serverBacked],
  )

  return { values, hydrating, save, serverBacked }
}
