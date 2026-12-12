import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { useUserPreferences } from '../hooks/useUserPreferences'
import {
  buildNutritionBlueprint,
  evaluateFoodGoalFit,
  getOptionLabel,
  HEALTH_GOAL_OPTIONS,
} from '../utils/healthMetrics'

interface FoodGoalFitCardProps {
  caloriesKcal?: number | null
  proteinG?: number | null
  sugarsG?: number | null
  fiberG?: number | null
  label?: string
}

export default function FoodGoalFitCard({
  caloriesKcal,
  proteinG,
  sugarsG,
  fiberG,
  label = 'Your Body Goal Fit',
}: FoodGoalFitCardProps) {
  const { values } = useUserPreferences()

  const blueprint = useMemo(
    () =>
      buildNutritionBlueprint({
        age: values.age,
        weight: values.weight,
        height: values.height,
        targetWeight: values.targetWeight,
        gender: values.gender,
        activityLevel: values.activityLevel,
        dietaryPreference: values.dietaryPreference,
        healthGoal: values.healthGoal,
        goalPace: values.goalPace,
        eatingHabit: values.eatingHabit,
        bmiStandard: values.bmiStandard,
        customCalorieGoal: values.dailyCalorieGoal,
      }),
    [values],
  )

  if (!blueprint.recommendedCalories) {
    return (
      <Link
        to="/planner"
        className="block rounded-2xl bg-gradient-to-r from-emerald-50 to-teal-50 border border-emerald-200/80 p-3.5 hover:border-emerald-300 transition-all"
      >
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="text-xl shrink-0">🎯</span>
            <div className="min-w-0">
              <p className="text-xs font-extrabold text-emerald-950 truncate">
                See if this fits your BMI & Calorie Goal
              </p>
              <p className="text-[11px] text-emerald-800/85 truncate">
                Set height, weight & goal (weight loss / gain) in 30 seconds →
              </p>
            </div>
          </div>
          <span className="text-xs font-black text-emerald-700 shrink-0">Setup</span>
        </div>
      </Link>
    )
  }

  if (!caloriesKcal || caloriesKcal <= 0) return null

  const fit = evaluateFoodGoalFit(
    { caloriesKcal, proteinG, sugarsG, fiberG },
    blueprint,
    values.healthGoal,
  )
  if (!fit) return null

  const styleMap = {
    great: {
      wrapper: 'bg-emerald-50/90 border-emerald-200 text-emerald-950',
      badge: 'bg-emerald-600 text-white',
      badgeText: 'Great Match',
      icon: '✅',
    },
    moderate: {
      wrapper: 'bg-amber-50/90 border-amber-200 text-amber-950',
      badge: 'bg-amber-500 text-white',
      badgeText: 'Portion Mindful',
      icon: '⚖️',
    },
    caution: {
      wrapper: 'bg-rose-50/90 border-rose-200 text-rose-950',
      badge: 'bg-rose-600 text-white',
      badgeText: 'High Budget Impact',
      icon: '⚠️',
    },
  }[fit.fitLevel]

  const goalLabel = getOptionLabel(HEALTH_GOAL_OPTIONS, values.healthGoal)

  return (
    <div className={`rounded-2xl border p-3.5 shadow-xs ${styleMap.wrapper}`}>
      <div className="flex items-center justify-between gap-2 mb-1.5">
        <div className="flex items-center gap-1.5 min-w-0">
          <span className="text-sm shrink-0">{styleMap.icon}</span>
          <span className="text-[11px] font-black uppercase tracking-wider truncate">
            {label} · {goalLabel}
          </span>
        </div>
        <span className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full shrink-0 ${styleMap.badge}`}>
          {styleMap.badgeText}
        </span>
      </div>

      <p className="text-xs font-extrabold leading-snug">{fit.headline}</p>
      <p className="text-[11px] opacity-85 mt-1 leading-relaxed">{fit.advice}</p>

      <div className="mt-2 pt-2 border-t border-black/10 flex items-center justify-between text-[10px] font-bold">
        <span>
          Daily Target: {blueprint.recommendedCalories} kcal
          {blueprint.bmi ? ` · BMI ${blueprint.bmi}` : ''}
        </span>
        <Link to="/planner" className="underline hover:opacity-80">
          Adjust Plan →
        </Link>
      </div>
    </div>
  )
}
