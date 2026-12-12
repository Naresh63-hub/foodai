import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { toast } from 'sonner'
import SafeAreaView from '../components/SafeAreaView'
import { useUserPreferences } from '../hooks/useUserPreferences'
import {
  ACTIVITY_LEVEL_OPTIONS,
  BmiStandard,
  buildNutritionBlueprint,
  DIETARY_PREFERENCE_OPTIONS,
  EATING_HABIT_OPTIONS,
  feetInchesToCm,
  GENDER_OPTIONS,
  getOptionLabel,
  GOAL_PACE_OPTIONS,
  HABIT_CATALOG,
  HEALTH_GOAL_OPTIONS,
  lbsToKg,
} from '../utils/healthMetrics'
import { triggerHaptic } from '../utils/haptics'

function getTodayHabitStorageKey() {
  return `foodai_daily_habits_${new Date().toISOString().split('T')[0]}`
}

interface DailyHabitLogState {
  completedIds: string[]
  waterGlasses: number
}

function readDailyHabitLog(): DailyHabitLogState {
  try {
    const raw = localStorage.getItem(getTodayHabitStorageKey())
    if (!raw) return { completedIds: [], waterGlasses: 0 }
    const parsed = JSON.parse(raw)
    return {
      completedIds: Array.isArray(parsed.completedIds) ? parsed.completedIds : [],
      waterGlasses: typeof parsed.waterGlasses === 'number' ? parsed.waterGlasses : 0,
    }
  } catch {
    return { completedIds: [], waterGlasses: 0 }
  }
}

export default function BodyPlanner() {
  const { values, save } = useUserPreferences()

  const [age, setAge] = useState(values.age || '26')
  const [weight, setWeight] = useState(values.weight || '68')
  const [height, setHeight] = useState(values.height || '170')
  const [targetWeight, setTargetWeight] = useState(values.targetWeight || '')
  const [gender, setGender] = useState(values.gender || 'male')
  const [activityLevel, setActivityLevel] = useState(values.activityLevel || 'moderate')
  const [dietaryPreference, setDietaryPreference] = useState(values.dietaryPreference || '')
  const [healthGoal, setHealthGoal] = useState(values.healthGoal || 'maintain')
  const [goalPace, setGoalPace] = useState<'mild' | 'steady' | 'intensive'>(
    (values.goalPace as 'mild' | 'steady' | 'intensive') || 'steady',
  )
  const [eatingHabit, setEatingHabit] = useState(values.eatingHabit || 'balanced_3_meals')
  const [bmiStandard, setBmiStandard] = useState<BmiStandard>(
    values.bmiStandard === 'asian' ? 'asian' : 'who',
  )
  const [selectedHabits, setSelectedHabits] = useState<string[]>(
    values.dailyHabits && values.dailyHabits.length > 0
      ? values.dailyHabits
      : ['hydrate_target', 'protein_target', 'steps_8k', 'sleep_7h'],
  )
  const [customCalories, setCustomCalories] = useState(values.dailyCalorieGoal || '')

  // Imperial quick-helper toggle
  const [unitSystem, setUnitSystem] = useState<'metric' | 'imperial'>('metric')
  const [feetInput, setFeetInput] = useState('5')
  const [inchesInput, setInchesInput] = useState('7')
  const [lbsInput, setLbsInput] = useState('150')
  const [saving, setSaving] = useState(false)

  // Daily check-in state (water glasses & completed habits today)
  const [dailyLog, setDailyLog] = useState<DailyHabitLogState>(() => readDailyHabitLog())

  // Re-sync draft once profile finishes hydrating
  useEffect(() => {
    if (values.age) setAge(values.age)
    if (values.weight) setWeight(values.weight)
    if (values.height) setHeight(values.height)
    if (values.targetWeight !== undefined) setTargetWeight(values.targetWeight)
    if (values.gender) setGender(values.gender)
    if (values.activityLevel) setActivityLevel(values.activityLevel)
    if (values.dietaryPreference !== undefined) setDietaryPreference(values.dietaryPreference)
    if (values.healthGoal) setHealthGoal(values.healthGoal)
    if (values.goalPace) setGoalPace(values.goalPace as 'mild' | 'steady' | 'intensive')
    if (values.eatingHabit) setEatingHabit(values.eatingHabit)
    if (values.bmiStandard === 'asian' || values.bmiStandard === 'who') setBmiStandard(values.bmiStandard)
    if (values.dailyHabits && values.dailyHabits.length > 0) setSelectedHabits(values.dailyHabits)
    if (values.dailyCalorieGoal) setCustomCalories(values.dailyCalorieGoal)
  }, [values])

  const persistDailyLog = (next: DailyHabitLogState) => {
    setDailyLog(next)
    try {
      localStorage.setItem(getTodayHabitStorageKey(), JSON.stringify(next))
    } catch {}
  }

  const toggleHabitToday = (id: string) => {
    triggerHaptic('selection')
    const exists = dailyLog.completedIds.includes(id)
    const nextIds = exists
      ? dailyLog.completedIds.filter((x) => x !== id)
      : [...dailyLog.completedIds, id]
    persistDailyLog({ ...dailyLog, completedIds: nextIds })
  }

  const updateWater = (delta: number) => {
    triggerHaptic('light')
    const nextGlasses = Math.max(0, Math.min(20, dailyLog.waterGlasses + delta))
    persistDailyLog({ ...dailyLog, waterGlasses: nextGlasses })
  }

  const blueprint = useMemo(
    () =>
      buildNutritionBlueprint({
        age,
        weight,
        height,
        targetWeight,
        gender,
        activityLevel,
        dietaryPreference,
        healthGoal,
        goalPace,
        eatingHabit,
        bmiStandard,
        customCalorieGoal: customCalories,
      }),
    [
      age,
      weight,
      height,
      targetWeight,
      gender,
      activityLevel,
      dietaryPreference,
      healthGoal,
      goalPace,
      eatingHabit,
      bmiStandard,
      customCalories,
    ],
  )

  const handleApplyImperial = (nextFeet: string, nextInches: string, nextLbs: string) => {
    setFeetInput(nextFeet)
    setInchesInput(nextInches)
    setLbsInput(nextLbs)
    const cm = feetInchesToCm(Number(nextFeet) || 0, Number(nextInches) || 0)
    const kg = lbsToKg(Number(nextLbs) || 0)
    if (cm > 30) setHeight(String(cm))
    if (kg > 1) setWeight(String(kg))
  }

  const toggleHabitSelection = (id: string) => {
    triggerHaptic('selection')
    setSelectedHabits((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    )
  }

  const handleUseRecommendedHabits = () => {
    triggerHaptic('light')
    setSelectedHabits(blueprint.recommendedHabitIds)
    toast.success('Updated daily habits for your selected goal!')
  }

  const handleSavePlan = async () => {
    setSaving(true)
    triggerHaptic('medium')
    const effectiveCalories =
      customCalories || (blueprint.recommendedCalories ? String(blueprint.recommendedCalories) : '')

    const res = await save({
      ...values,
      age,
      weight,
      height,
      targetWeight,
      gender,
      activityLevel,
      dietaryPreference,
      healthGoal,
      goalPace,
      eatingHabit,
      dailyHabits: selectedHabits,
      bmiStandard,
      dailyCalorieGoal: effectiveCalories,
    })
    setSaving(false)
    toast.success(
      res === 'server'
        ? 'Body plan, calorie goal & habits saved to your account!'
        : 'Body plan, calorie goal & habits saved!',
    )
  }

  // Visual BMI gauge marker (clamped between BMI 14 and 38)
  const bmiGaugePercent =
    blueprint.bmi !== null
      ? Math.max(2, Math.min(98, ((blueprint.bmi - 14) / (38 - 14)) * 100))
      : 50

  const waterTargetGlasses = blueprint.waterLiters
    ? Math.max(6, Math.round((blueprint.waterLiters * 1000) / 250))
    : 8

  const showsPaceSelector =
    healthGoal === 'lose_weight' || healthGoal === 'gain_weight' || healthGoal === 'gain_muscle'

  return (
    <SafeAreaView>
      <div className="px-4 sm:px-5 py-6 pb-36 max-w-md mx-auto w-full box-border space-y-5">
        {/* Header */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <Link
              to="/"
              className="w-9 h-9 rounded-2xl bg-gray-100 hover:bg-gray-200 flex items-center justify-center text-gray-700 font-bold shrink-0"
              aria-label="Back home"
            >
              ←
            </Link>
            <div className="min-w-0">
              <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 text-[10px] font-extrabold uppercase tracking-wider">
                <span>⚖️</span>
                <span>Body & Calorie Coach</span>
              </div>
              <h1 className="text-xl sm:text-2xl font-black text-gray-900 tracking-tight truncate">
                BMI, Calories & Habits
              </h1>
            </div>
          </div>
          <Link
            to="/tracker"
            className="px-3 py-1.5 rounded-xl bg-gray-900 text-white text-[11px] font-bold shrink-0 hover:bg-gray-800"
          >
            Progress →
          </Link>
        </div>

        {/* 1. LIVE BMI & CALORIE SUMMARY HERO CARD */}
        <div className="rounded-3xl bg-gradient-to-br from-gray-900 via-emerald-950 to-teal-900 text-white p-5 shadow-soft">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-300">
                Recommended Calories To Eat
              </p>
              <div className="flex items-baseline gap-1.5 mt-1">
                <span className="text-4xl font-black tracking-tight">
                  {blueprint.recommendedCalories ?? '—'}
                </span>
                <span className="text-xs font-bold text-emerald-200">kcal / day</span>
              </div>
              <p className="text-[11px] text-white/80 mt-0.5">
                {getOptionLabel(HEALTH_GOAL_OPTIONS, healthGoal)}
                {blueprint.calorieDelta !== 0
                  ? ` (${blueprint.calorieDelta > 0 ? `+${blueprint.calorieDelta}` : blueprint.calorieDelta} kcal vs maintenance)`
                  : ' (Maintenance balance)'}
              </p>
            </div>

            {blueprint.bmi !== null && blueprint.bmiCategory && (
              <div className="text-right shrink-0">
                <p className="text-[10px] font-bold uppercase text-white/70">Your BMI</p>
                <p className="text-2xl font-black">{blueprint.bmi}</p>
                <span
                  className={`inline-block mt-0.5 text-[10px] font-extrabold px-2 py-0.5 rounded-full border ${blueprint.bmiCategory.badgeClass}`}
                >
                  {blueprint.bmiCategory.label}
                </span>
              </div>
            )}
          </div>

          {/* Visual BMI Gradient Bar */}
          {blueprint.bmi !== null && (
            <div className="mt-4">
              <div className="relative h-3 rounded-full overflow-hidden flex bg-white/10">
                <div className="h-full bg-sky-400" style={{ width: '19%' }} title="Underweight" />
                <div
                  className="h-full bg-emerald-400"
                  style={{ width: bmiStandard === 'asian' ? '19%' : '27%' }}
                  title="Healthy"
                />
                <div
                  className="h-full bg-amber-400"
                  style={{ width: bmiStandard === 'asian' ? '8%' : '21%' }}
                  title="Overweight"
                />
                <div className="h-full bg-rose-500 flex-1" title="Obese" />
              </div>
              <div className="relative h-3 -mt-3 pointer-events-none">
                <div
                  className="absolute top-0 -translate-x-1/2 w-3.5 h-3.5 rounded-full bg-white border-2 border-gray-950 shadow-md transition-all duration-300"
                  style={{ left: `${bmiGaugePercent}%` }}
                />
              </div>
              <div className="flex justify-between text-[10px] text-white/70 mt-1.5 font-semibold">
                <span>14</span>
                <span>18.5</span>
                <span>{bmiStandard === 'asian' ? '23 (Asian)' : '25 (WHO)'}</span>
                <span>{bmiStandard === 'asian' ? '25+' : '30+'}</span>
              </div>
            </div>
          )}

          {/* BMR, TDEE, Healthy Range */}
          <div className="grid grid-cols-3 gap-2 mt-4 pt-3 border-t border-white/15 text-center">
            <div className="rounded-xl bg-white/10 p-2">
              <p className="text-[10px] text-white/70 font-bold">Rest Burn (BMR)</p>
              <p className="text-xs font-black mt-0.5">
                {blueprint.bmr ? `${blueprint.bmr} kcal` : '—'}
              </p>
            </div>
            <div className="rounded-xl bg-white/10 p-2">
              <p className="text-[10px] text-white/70 font-bold">Daily Burn (TDEE)</p>
              <p className="text-xs font-black mt-0.5">
                {blueprint.tdee ? `${blueprint.tdee} kcal` : '—'}
              </p>
            </div>
            <div className="rounded-xl bg-white/10 p-2">
              <p className="text-[10px] text-white/70 font-bold">Ideal Weight</p>
              <p className="text-xs font-black mt-0.5">
                {blueprint.healthyWeightRange
                  ? `${blueprint.healthyWeightRange.minKg}–${blueprint.healthyWeightRange.maxKg} kg`
                  : '—'}
              </p>
            </div>
          </div>

          {blueprint.bmiCategory && (
            <p className="mt-3 text-[11px] text-emerald-100/90 leading-relaxed">
              {blueprint.bmiCategory.summary}
            </p>
          )}
        </div>

        {/* 2. BODY METRICS INPUTS (AGE, WEIGHT, HEIGHT, GENDER, ACTIVITY) */}
        <section className="rounded-3xl bg-white shadow-card border border-gray-100 p-4 space-y-3.5">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-xs font-black uppercase tracking-wider text-gray-800">
              1. Body Metrics & BMI Standard
            </h2>
            <div className="flex items-center gap-1 bg-gray-100 p-0.5 rounded-xl text-[10px] font-bold">
              <button
                type="button"
                onClick={() => setUnitSystem('metric')}
                className={`px-2 py-1 rounded-lg ${
                  unitSystem === 'metric' ? 'bg-white shadow-xs text-emerald-800 font-black' : 'text-gray-500'
                }`}
              >
                cm / kg
              </button>
              <button
                type="button"
                onClick={() => setUnitSystem('imperial')}
                className={`px-2 py-1 rounded-lg ${
                  unitSystem === 'imperial' ? 'bg-white shadow-xs text-emerald-800 font-black' : 'text-gray-500'
                }`}
              >
                ft / lbs
              </button>
            </div>
          </div>

          {unitSystem === 'metric' ? (
            <div className="grid grid-cols-3 gap-2">
              <div>
                <label htmlFor="planner-age" className="block text-[10px] font-bold text-gray-600 mb-1">
                  🎂 Age
                </label>
                <input
                  id="planner-age"
                  type="number"
                  min={5}
                  max={120}
                  value={age}
                  onChange={(e) => setAge(e.target.value)}
                  className="w-full rounded-xl border border-gray-200 bg-gray-50 px-2.5 py-2 text-sm font-bold focus:outline-none focus:ring-2 focus:ring-emerald-400"
                />
              </div>
              <div>
                <label htmlFor="planner-weight" className="block text-[10px] font-bold text-gray-600 mb-1">
                  ⚖️ Weight (kg)
                </label>
                <input
                  id="planner-weight"
                  type="number"
                  min={10}
                  max={400}
                  step="0.5"
                  value={weight}
                  onChange={(e) => setWeight(e.target.value)}
                  className="w-full rounded-xl border border-gray-200 bg-gray-50 px-2.5 py-2 text-sm font-bold focus:outline-none focus:ring-2 focus:ring-emerald-400"
                />
              </div>
              <div>
                <label htmlFor="planner-height" className="block text-[10px] font-bold text-gray-600 mb-1">
                  📏 Height (cm)
                </label>
                <input
                  id="planner-height"
                  type="number"
                  min={50}
                  max={260}
                  step="0.5"
                  value={height}
                  onChange={(e) => setHeight(e.target.value)}
                  className="w-full rounded-xl border border-gray-200 bg-gray-50 px-2.5 py-2 text-sm font-bold focus:outline-none focus:ring-2 focus:ring-emerald-400"
                />
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-4 gap-2">
              <div>
                <label htmlFor="planner-age-imp" className="block text-[10px] font-bold text-gray-600 mb-1">
                  🎂 Age
                </label>
                <input
                  id="planner-age-imp"
                  type="number"
                  min={5}
                  max={120}
                  value={age}
                  onChange={(e) => setAge(e.target.value)}
                  className="w-full rounded-xl border border-gray-200 bg-gray-50 px-2 py-2 text-sm font-bold"
                />
              </div>
              <div>
                <label htmlFor="planner-feet" className="block text-[10px] font-bold text-gray-600 mb-1">
                  📏 Feet
                </label>
                <input
                  id="planner-feet"
                  type="number"
                  min={1}
                  max={8}
                  value={feetInput}
                  onChange={(e) => handleApplyImperial(e.target.value, inchesInput, lbsInput)}
                  className="w-full rounded-xl border border-gray-200 bg-gray-50 px-2 py-2 text-sm font-bold"
                />
              </div>
              <div>
                <label htmlFor="planner-inches" className="block text-[10px] font-bold text-gray-600 mb-1">
                  Inches
                </label>
                <input
                  id="planner-inches"
                  type="number"
                  min={0}
                  max={11}
                  value={inchesInput}
                  onChange={(e) => handleApplyImperial(feetInput, e.target.value, lbsInput)}
                  className="w-full rounded-xl border border-gray-200 bg-gray-50 px-2 py-2 text-sm font-bold"
                />
              </div>
              <div>
                <label htmlFor="planner-lbs" className="block text-[10px] font-bold text-gray-600 mb-1">
                  ⚖️ lbs
                </label>
                <input
                  id="planner-lbs"
                  type="number"
                  min={20}
                  max={700}
                  value={lbsInput}
                  onChange={(e) => handleApplyImperial(feetInput, inchesInput, e.target.value)}
                  className="w-full rounded-xl border border-gray-200 bg-gray-50 px-2 py-2 text-sm font-bold"
                />
              </div>
            </div>
          )}

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label htmlFor="planner-gender" className="block text-[10px] font-bold text-gray-600 mb-1">
                🧬 Biological Sex
              </label>
              <select
                id="planner-gender"
                value={gender}
                onChange={(e) => setGender(e.target.value)}
                className="w-full rounded-xl border border-gray-200 bg-gray-50 px-2.5 py-2 text-xs font-bold"
              >
                {GENDER_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>{o.label}</option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="planner-diet" className="block text-[10px] font-bold text-gray-600 mb-1">
                🥗 Diet Style
              </label>
              <select
                id="planner-diet"
                value={dietaryPreference}
                onChange={(e) => setDietaryPreference(e.target.value)}
                className="w-full rounded-xl border border-gray-200 bg-gray-50 px-2.5 py-2 text-xs font-bold"
              >
                {DIETARY_PREFERENCE_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>{o.label}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label htmlFor="planner-activity" className="block text-[10px] font-bold text-gray-600 mb-1">
                🏃 Activity Level
              </label>
              <select
                id="planner-activity"
                value={activityLevel}
                onChange={(e) => setActivityLevel(e.target.value)}
                className="w-full rounded-xl border border-gray-200 bg-gray-50 px-2.5 py-2 text-xs font-bold"
              >
                {ACTIVITY_LEVEL_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>{o.label}</option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="planner-target-weight" className="block text-[10px] font-bold text-gray-600 mb-1">
                🏁 Target Weight (kg)
              </label>
              <input
                id="planner-target-weight"
                type="number"
                min={20}
                max={300}
                step="0.5"
                value={targetWeight}
                onChange={(e) => setTargetWeight(e.target.value)}
                placeholder="e.g. 64"
                className="w-full rounded-xl border border-gray-200 bg-gray-50 px-2.5 py-2 text-xs font-bold"
              />
            </div>
          </div>

          {/* BMI Cutoff Toggle: WHO vs Asian/Indian */}
          <div className="flex items-center justify-between pt-1 border-t border-gray-100 text-[11px]">
            <span className="font-bold text-gray-600">BMI Cutoff Standard:</span>
            <div className="flex gap-1 bg-gray-100 p-0.5 rounded-xl">
              <button
                type="button"
                onClick={() => setBmiStandard('who')}
                className={`px-2.5 py-1 rounded-lg font-bold ${
                  bmiStandard === 'who' ? 'bg-white text-emerald-800 shadow-xs' : 'text-gray-500'
                }`}
              >
                Global WHO (25+)
              </button>
              <button
                type="button"
                onClick={() => setBmiStandard('asian')}
                className={`px-2.5 py-1 rounded-lg font-bold ${
                  bmiStandard === 'asian' ? 'bg-white text-emerald-800 shadow-xs' : 'text-gray-500'
                }`}
              >
                Asian / Indian (23+)
              </button>
            </div>
          </div>
        </section>

        {/* 3. GOAL & PACE SELECTOR */}
        <section className="rounded-3xl bg-white shadow-card border border-gray-100 p-4 space-y-3">
          <h2 className="text-xs font-black uppercase tracking-wider text-gray-800">
            2. Body Goal & Speed Options
          </h2>

          <div className="grid grid-cols-2 gap-2">
            {HEALTH_GOAL_OPTIONS.filter((g) => g.value !== '').map((g) => {
              const active = healthGoal === g.value
              return (
                <button
                  key={g.value}
                  type="button"
                  onClick={() => {
                    triggerHaptic('selection')
                    setCustomCalories('')
                    setHealthGoal(g.value)
                  }}
                  className={`p-2.5 rounded-2xl border text-left transition-all cursor-pointer ${
                    active
                      ? 'bg-emerald-50 border-emerald-500 text-emerald-950 ring-1 ring-emerald-400 shadow-xs'
                      : 'bg-gray-50/70 border-gray-200 text-gray-800 hover:border-gray-300'
                  }`}
                >
                  <p className="text-xs font-extrabold leading-tight">{g.label}</p>
                </button>
              )
            })}
          </div>

          {showsPaceSelector && (
            <div className="pt-2 border-t border-gray-100">
              <p className="text-[11px] font-bold text-gray-700 mb-2">
                {healthGoal === 'lose_weight'
                  ? 'Select Weight Loss Pace:'
                  : 'Select Weight / Muscle Gain Pace:'}
              </p>
              <div className="grid grid-cols-3 gap-1.5">
                {GOAL_PACE_OPTIONS.map((p) => {
                  const selected = goalPace === p.value
                  return (
                    <button
                      key={p.value}
                      type="button"
                      onClick={() => {
                        setCustomCalories('')
                        setGoalPace(p.value)
                      }}
                      className={`p-2 rounded-xl border text-center transition-all cursor-pointer ${
                        selected
                          ? 'bg-indigo-50 border-indigo-500 text-indigo-950 font-black'
                          : 'bg-gray-50 border-gray-200 text-gray-600'
                      }`}
                    >
                      <p className="text-[11px] font-extrabold">{p.label.split(' ')[0]}</p>
                      <p className="text-[9px] text-gray-500 mt-0.5 leading-tight">{p.subtitle}</p>
                    </button>
                  )
                })}
              </div>
            </div>
          )}

          {blueprint.estimatedWeeksToTarget !== null && blueprint.weeklyChangeKg !== null && (
            <div className="rounded-2xl bg-indigo-50 border border-indigo-200 p-3 text-xs text-indigo-950 flex items-center justify-between gap-2">
              <div>
                <p className="font-extrabold">
                  ⏱️ Estimated Timeline: ~{blueprint.estimatedWeeksToTarget} weeks
                </p>
                <p className="text-[11px] text-indigo-800">
                  From {weight} kg → {targetWeight} kg ({blueprint.weeklyChangeKg > 0 ? '+' : ''}
                  {blueprint.weeklyChangeKg} kg/week)
                </p>
              </div>
            </div>
          )}

          {/* Optional Custom Override */}
          <div className="flex items-center gap-2 pt-1">
            <label htmlFor="planner-custom-cal" className="text-[11px] font-bold text-gray-600 shrink-0">
              Custom kcal override:
            </label>
            <input
              id="planner-custom-cal"
              type="number"
              min={500}
              max={10000}
              step={10}
              value={customCalories}
              onChange={(e) => setCustomCalories(e.target.value)}
              placeholder={blueprint.recommendedCalories ? `Auto (${blueprint.recommendedCalories})` : 'Auto'}
              className="flex-1 rounded-xl border border-gray-200 bg-gray-50 px-2.5 py-1.5 text-xs font-bold"
            />
          </div>
        </section>

        {/* 4. DAILY MACROS, WATER & MEAL SCHEDULE */}
        {blueprint.macros && (
          <section className="rounded-3xl bg-white shadow-card border border-gray-100 p-4 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-xs font-black uppercase tracking-wider text-gray-800">
                3. Daily Nutrients & Meal Split
              </h2>
              {blueprint.waterLiters && (
                <span className="text-[11px] font-extrabold text-sky-800 bg-sky-50 border border-sky-200 px-2.5 py-0.5 rounded-full">
                  💧 {blueprint.waterLiters}L Water/day
                </span>
              )}
            </div>

            {/* 4 Macro Pill Cards */}
            <div className="grid grid-cols-4 gap-2 text-center">
              <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-2.5">
                <p className="text-[10px] font-bold text-emerald-700">Protein</p>
                <p className="text-base font-black text-emerald-950">{blueprint.macros.proteinG}g</p>
                <p className="text-[9px] font-bold text-emerald-600">{blueprint.macros.proteinPct}%</p>
              </div>
              <div className="rounded-2xl bg-amber-50 border border-amber-200 p-2.5">
                <p className="text-[10px] font-bold text-amber-700">Carbs</p>
                <p className="text-base font-black text-amber-950">{blueprint.macros.carbsG}g</p>
                <p className="text-[9px] font-bold text-amber-600">{blueprint.macros.carbsPct}%</p>
              </div>
              <div className="rounded-2xl bg-rose-50 border border-rose-200 p-2.5">
                <p className="text-[10px] font-bold text-rose-700">Healthy Fat</p>
                <p className="text-base font-black text-rose-950">{blueprint.macros.fatG}g</p>
                <p className="text-[9px] font-bold text-rose-600">{blueprint.macros.fatPct}%</p>
              </div>
              <div className="rounded-2xl bg-teal-50 border border-teal-200 p-2.5">
                <p className="text-[10px] font-bold text-teal-700">Fiber</p>
                <p className="text-base font-black text-teal-950">{blueprint.macros.fiberG}g</p>
                <p className="text-[9px] font-bold text-teal-600">Gut goal</p>
              </div>
            </div>

            {/* Eating Habit / Meal Schedule Selector */}
            <div>
              <label htmlFor="planner-eating-habit" className="block text-[11px] font-bold text-gray-700 mb-1.5">
                🍽️ Eating Schedule According to Your Habit:
              </label>
              <select
                id="planner-eating-habit"
                value={eatingHabit}
                onChange={(e) => setEatingHabit(e.target.value)}
                className="w-full rounded-xl border border-gray-200 bg-gray-50 px-3 py-2 text-xs font-bold"
              >
                {EATING_HABIT_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.icon} {opt.label}
                  </option>
                ))}
              </select>
              <p className="text-[10px] text-gray-500 mt-1">
                {EATING_HABIT_OPTIONS.find((o) => o.value === eatingHabit)?.description}
              </p>
            </div>

            {/* Meal Calorie Budget Breakdown */}
            <div className="space-y-1.5">
              {blueprint.mealSplit.map((m) => (
                <div
                  key={m.slot}
                  className="flex items-center justify-between p-2.5 rounded-2xl bg-gray-50 border border-gray-100 text-xs"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="text-base">{m.icon}</span>
                    <div className="min-w-0">
                      <p className="font-bold text-gray-900 truncate">{m.slot}</p>
                      <p className="text-[10px] text-gray-400">{m.timeHint} · {m.pct}% budget</p>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="font-black text-emerald-800">{m.calories} kcal</p>
                    <p className="text-[10px] font-semibold text-gray-500">{m.proteinG}g protein</p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* 5. PERSONALIZED HABIT TRACKER & DAILY WATER CHECK-IN */}
        <section className="rounded-3xl bg-white shadow-card border border-gray-100 p-4 space-y-3.5">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-xs font-black uppercase tracking-wider text-gray-800">
                4. Daily Habits & Hydration Check-In
              </h2>
              <p className="text-[10px] text-gray-500">
                Choose your habits below & tap to check off today
              </p>
            </div>
            <button
              type="button"
              onClick={handleUseRecommendedHabits}
              className="text-[10px] font-extrabold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-xl hover:bg-emerald-100 shrink-0"
            >
              Auto-Pick
            </button>
          </div>

          {/* Interactive Water Counter */}
          <div className="rounded-2xl bg-sky-50 border border-sky-200 p-3 flex items-center justify-between gap-2">
            <div>
              <p className="text-xs font-extrabold text-sky-950">
                💧 Today&apos;s Water: {dailyLog.waterGlasses} / {waterTargetGlasses} glasses
              </p>
              <p className="text-[10px] text-sky-800">
                {(dailyLog.waterGlasses * 0.25).toFixed(2)}L of {blueprint.waterLiters ?? 2.5}L target (250ml/glass)
              </p>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => updateWater(-1)}
                className="w-7 h-7 rounded-xl bg-white border border-sky-200 font-black text-sky-900"
                aria-label="Remove water glass"
              >
                −
              </button>
              <button
                type="button"
                onClick={() => updateWater(1)}
                className="px-2.5 h-7 rounded-xl bg-sky-600 text-white text-xs font-black hover:bg-sky-700"
              >
                +1 Glass
              </button>
            </div>
          </div>

          {/* Interactive Habit Cards */}
          <div className="space-y-2">
            {HABIT_CATALOG.map((habit) => {
              const isTracked = selectedHabits.includes(habit.id)
              const isDoneToday = dailyLog.completedIds.includes(habit.id)
              return (
                <div
                  key={habit.id}
                  className={`rounded-2xl border p-3 transition-all flex items-start justify-between gap-2.5 ${
                    isDoneToday
                      ? 'bg-emerald-50 border-emerald-400'
                      : isTracked
                      ? 'bg-white border-gray-200'
                      : 'bg-gray-50/60 border-gray-100 opacity-70'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => (isTracked ? toggleHabitToday(habit.id) : toggleHabitSelection(habit.id))}
                    className="flex items-start gap-2.5 text-left flex-1 min-w-0 cursor-pointer"
                  >
                    <span className="text-xl shrink-0">{habit.icon}</span>
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <p className={`text-xs font-extrabold ${isDoneToday ? 'line-through text-emerald-800' : 'text-gray-900'}`}>
                          {habit.title}
                        </p>
                        <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-full bg-gray-100 text-gray-600">
                          {habit.targetText}
                        </span>
                      </div>
                      <p className="text-[10px] text-gray-500 mt-0.5 leading-snug">{habit.description}</p>
                    </div>
                  </button>

                  <div className="flex flex-col items-end gap-1 shrink-0">
                    {isTracked && (
                      <button
                        type="button"
                        onClick={() => toggleHabitToday(habit.id)}
                        className={`px-2 py-1 rounded-lg text-[10px] font-black transition-all cursor-pointer ${
                          isDoneToday
                            ? 'bg-emerald-600 text-white'
                            : 'bg-gray-100 text-gray-700 hover:bg-emerald-100'
                        }`}
                      >
                        {isDoneToday ? '✓ Done' : 'Mark'}
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => toggleHabitSelection(habit.id)}
                      className="text-[9px] font-bold text-gray-400 hover:text-gray-700 underline"
                    >
                      {isTracked ? 'Remove' : '+ Track'}
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        </section>

        {/* 6. PERSONALIZED FOOD & HABIT COACH TIPS */}
        {blueprint.tips.length > 0 && (
          <section className="rounded-3xl bg-amber-50/90 border border-amber-200 p-4 space-y-2">
            <h2 className="text-xs font-black uppercase tracking-wider text-amber-950 flex items-center gap-1.5">
              <span>💡</span>
              <span>Nutrition Advice for Your Goal</span>
            </h2>
            <ul className="space-y-1.5">
              {blueprint.tips.map((tip, i) => (
                <li key={i} className="text-[11px] text-amber-950 leading-relaxed flex items-start gap-1.5">
                  <span className="font-black text-amber-700">•</span>
                  <span>{tip}</span>
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* SAVE ACTION */}
        <button
          type="button"
          onClick={handleSavePlan}
          disabled={saving}
          className="w-full rounded-2xl bg-emerald-600 hover:bg-emerald-700 active:scale-[0.99] text-white font-black py-3.5 text-sm shadow-soft transition-all disabled:opacity-60 cursor-pointer"
        >
          {saving ? 'Saving Body Plan…' : '💾 Save Plan, Calories & Habits'}
        </button>
      </div>
    </SafeAreaView>
  )
}
