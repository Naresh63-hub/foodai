export interface ConditionOption {
  id: string
  title: string
  icon: string
  description: string
  category: 'metabolic' | 'cardio' | 'allergy' | 'special'
}

export const AVAILABLE_CONDITIONS: ConditionOption[] = [
  {
    id: 'diabetes',
    title: 'Diabetes / Pre-diabetes',
    icon: '🩸',
    description: 'Warns on high simple sugars, maltodextrin, high GI syrups & fast carbs.',
    category: 'metabolic',
  },
  {
    id: 'hypertension',
    title: 'Hypertension / High BP',
    icon: '🫀',
    description: 'Flags high sodium (>1.25g salt/100g), MSG, sodium benzoate & baking soda.',
    category: 'cardio',
  },
  {
    id: 'heart_disease',
    title: 'High Cholesterol / Heart Health',
    icon: '🧈',
    description: 'Alerts on refined palm oil, hydrogenated fats, trans fats & saturated lipids.',
    category: 'cardio',
  },
  {
    id: 'child_mode',
    title: 'Child Mode (<12 yrs)',
    icon: '👶',
    description: 'Strict checks for synthetic azo dyes (Tartrazine, Sunset Yellow) & excess sugar.',
    category: 'special',
  },
  {
    id: 'celiac',
    title: 'Celiac / Gluten Sensitivity',
    icon: '🌾',
    description: 'Strict alerts for wheat, maida, atta, barley, rye, malt & gluten grains.',
    category: 'allergy',
  },
  {
    id: 'lactose',
    title: 'Lactose Intolerance',
    icon: '🥛',
    description: 'Detects milk solids, whey protein, casein, butterfat & dairy derivatives.',
    category: 'allergy',
  },
  {
    id: 'nut_allergy',
    title: 'Nut & Peanut Allergy',
    icon: '🥜',
    description: 'Severe allergy warning for peanuts, cashews, almonds & tree nuts.',
    category: 'allergy',
  },
  {
    id: 'soy_allergy',
    title: 'Soy Allergy',
    icon: '🌱',
    description: 'Flags soy protein, soya lecithin (INS 322) & soybean derivatives.',
    category: 'allergy',
  },
  {
    id: 'kidney_disease',
    title: 'Kidney / Renal Health',
    icon: '🫘',
    description: 'Warns on inorganic phosphate & potassium additives causing filtration strain.',
    category: 'metabolic',
  },
  {
    id: 'fatty_liver',
    title: 'Fatty Liver / NAFLD',
    icon: '🩺',
    description: 'Monitors high-fructose corn syrup, liquid sugars & hepatic fat drivers.',
    category: 'metabolic',
  },
  {
    id: 'pcos',
    title: 'PCOS / Hormonal Balance',
    icon: '🌸',
    description: 'Warns on high glycemic refined sugars & simple starches worsening insulin resistance.',
    category: 'metabolic',
  },
  {
    id: 'pregnancy',
    title: 'Pregnancy & Nursing Safe Mode',
    icon: '🤰',
    description: 'Flags unpasteurized dairy, synthetic sweeteners (saccharin), and excess stimulants.',
    category: 'special',
  },
  {
    id: 'low_fodmap',
    title: 'IBS / Low FODMAP & Gut Care',
    icon: '🌿',
    description: 'Detects fermentable polyols (maltitol, sorbitol) and isolated inulin fibers causing bloating.',
    category: 'special',
  },
]

export const CONDITION_MAP: Record<string, ConditionOption> = Object.fromEntries(
  AVAILABLE_CONDITIONS.map((c) => [c.id, c])
)

export interface SelectOption {
  value: string
  label: string
}

export const GENDER_OPTIONS: SelectOption[] = [
  { value: '', label: 'Prefer not to say' },
  { value: 'male', label: 'Male' },
  { value: 'female', label: 'Female' },
  { value: 'other', label: 'Other' },
]

export const ACTIVITY_LEVEL_OPTIONS: SelectOption[] = [
  { value: '', label: 'Not set' },
  { value: 'sedentary', label: 'Sedentary (Desk / Minimal exercise)' },
  { value: 'light', label: 'Lightly Active (1–3 days/week)' },
  { value: 'moderate', label: 'Moderately Active (3–5 days/week)' },
  { value: 'active', label: 'Very Active (6–7 days/week)' },
  { value: 'very_active', label: 'Athlete / Physical job' },
]

export const DIETARY_PREFERENCE_OPTIONS: SelectOption[] = [
  { value: '', label: 'No Restriction (Omnivore)' },
  { value: 'vegetarian', label: 'Vegetarian' },
  { value: 'vegan', label: 'Vegan (Plant-based)' },
  { value: 'eggetarian', label: 'Eggetarian' },
  { value: 'pescatarian', label: 'Pescatarian' },
  { value: 'jain', label: 'Jain (No root veggies)' },
  { value: 'keto', label: 'Keto / Low-Carb' },
  { value: 'halal', label: 'Halal' },
]

export const HEALTH_GOAL_OPTIONS: SelectOption[] = [
  { value: '', label: 'General Wellness' },
  { value: 'lose_weight', label: 'Weight Loss / Fat Loss' },
  { value: 'maintain', label: 'Maintain Healthy Body' },
  { value: 'gain_weight', label: 'Healthy Weight Gain' },
  { value: 'gain_muscle', label: 'Muscle Gain / High Protein' },
  { value: 'body_recomp', label: 'Body Recomposition (Tone & Lean)' },
  { value: 'athletic_endurance', label: 'Athletic Energy & Endurance' },
  { value: 'manage_blood_sugar', label: 'Blood Sugar & Glycemic Control' },
  { value: 'heart_health', label: 'Heart & Cholesterol Care' },
  { value: 'pcos_hormonal', label: 'PCOS & Hormonal Balance' },
  { value: 'gut_wellness', label: 'Gut Health & Clean Digestion' },
]

export type BmiStandard = 'who' | 'asian'

export interface GoalPaceOption {
  value: 'mild' | 'steady' | 'intensive'
  label: string
  subtitle: string
  deltaKcal: number
  weeklyKg: number
}

export const GOAL_PACE_OPTIONS: GoalPaceOption[] = [
  {
    value: 'mild',
    label: 'Mild & Easy',
    subtitle: '±250 kcal/day (~0.25 kg/wk)',
    deltaKcal: 250,
    weeklyKg: 0.25,
  },
  {
    value: 'steady',
    label: 'Steady (Recommended)',
    subtitle: '±450 kcal/day (~0.45 kg/wk)',
    deltaKcal: 450,
    weeklyKg: 0.45,
  },
  {
    value: 'intensive',
    label: 'Focused / Intensive',
    subtitle: '±650 kcal/day (~0.65 kg/wk)',
    deltaKcal: 650,
    weeklyKg: 0.65,
  },
]

export interface EatingHabitOption {
  value: string
  label: string
  icon: string
  description: string
  recommendedFor: string[]
}

export const EATING_HABIT_OPTIONS: EatingHabitOption[] = [
  {
    value: 'balanced_3_meals',
    label: '3 Balanced Meals + Light Snack',
    icon: '🍽️',
    description: 'Breakfast, lunch, evening fruit/nuts & dinner spaced evenly.',
    recommendedFor: ['maintain', 'heart_health', 'manage_blood_sugar', ''],
  },
  {
    value: 'frequent_5_meals',
    label: '5–6 Smaller Frequent Meals',
    icon: '🥣',
    description: 'Easier calorie surplus for weight gain or smooth blood sugar control.',
    recommendedFor: ['gain_weight', 'gain_muscle', 'athletic_endurance', 'gut_wellness'],
  },
  {
    value: 'if_16_8',
    label: 'Intermittent Fasting (16:8 Window)',
    icon: '⏱️',
    description: 'Eat all daily calories between 12 PM – 8 PM to curb snacking.',
    recommendedFor: ['lose_weight', 'body_recomp', 'pcos_hormonal'],
  },
  {
    value: 'early_dinner',
    label: 'Early Light Dinner (Before 8 PM)',
    icon: '🌙',
    description: 'Heavier breakfast & lunch, lighter dinner for better sleep & fat metabolism.',
    recommendedFor: ['lose_weight', 'manage_blood_sugar', 'maintain', 'gut_wellness'],
  },
  {
    value: 'pre_post_workout',
    label: 'Workout-Fueled Meal Timing',
    icon: '🏋️',
    description: 'Higher carbs + protein around training sessions for muscle recovery.',
    recommendedFor: ['gain_muscle', 'body_recomp', 'athletic_endurance'],
  },
]

export interface DailyHabitItem {
  id: string
  title: string
  icon: string
  description: string
  targetText: string
  goals: string[]
}

export const HABIT_CATALOG: DailyHabitItem[] = [
  {
    id: 'hydrate_target',
    title: 'Hit Daily Water Goal',
    icon: '💧',
    description: 'Drink steadily across morning, pre-meal, and afternoon.',
    targetText: '8–12 glasses',
    goals: ['lose_weight', 'gain_weight', 'gain_muscle', 'maintain', 'gut_wellness'],
  },
  {
    id: 'protein_target',
    title: 'Meet Daily Protein Target',
    icon: '🥚',
    description: 'Include dal, paneer, curd, eggs, soy, fish, or lean meat in every meal.',
    targetText: 'Every main meal',
    goals: ['lose_weight', 'gain_muscle', 'gain_weight', 'body_recomp', 'pcos_hormonal'],
  },
  {
    id: 'zero_sugary_drinks',
    title: 'Zero Sugary Drinks & Soda',
    icon: '🚫',
    description: 'Skip sodas, packaged fruit juices, and excess tea/coffee sugar.',
    targetText: '0 liquid sugar',
    goals: ['lose_weight', 'manage_blood_sugar', 'heart_health', 'pcos_hormonal'],
  },
  {
    id: 'steps_8k',
    title: '8,000+ Steps / 30m Movement',
    icon: '👟',
    description: 'Light post-meal walks boost glucose disposal and steady calorie burn.',
    targetText: '30–45 min/day',
    goals: ['lose_weight', 'maintain', 'manage_blood_sugar', 'heart_health', 'body_recomp'],
  },
  {
    id: 'home_cooked',
    title: 'Home-Cooked Whole Meals',
    icon: '🍲',
    description: 'Prioritize minimally processed whole grains, legumes, and fresh produce.',
    targetText: '2+ whole meals',
    goals: ['maintain', 'gut_wellness', 'heart_health', 'gain_weight'],
  },
  {
    id: 'veggies_fiber',
    title: '2+ Servings Veggies & Fiber',
    icon: '🥦',
    description: 'Eat salad or cooked greens before carbs to blunt glucose spikes.',
    targetText: '25–35g fiber/day',
    goals: ['lose_weight', 'manage_blood_sugar', 'gut_wellness', 'heart_health'],
  },
  {
    id: 'early_dinner',
    title: 'No Late-Night Heavy Eating',
    icon: '🌙',
    description: 'Finish dinner 2–3 hours before bedtime for deeper recovery.',
    targetText: 'Before 8:30 PM',
    goals: ['lose_weight', 'gut_wellness', 'maintain', 'manage_blood_sugar'],
  },
  {
    id: 'sleep_7h',
    title: '7–8 Hours Quality Sleep',
    icon: '😴',
    description: 'Good sleep keeps hunger hormones (ghrelin/leptin) and muscle repair balanced.',
    targetText: '7–8 hrs',
    goals: ['gain_muscle', 'lose_weight', 'gain_weight', 'body_recomp', 'pcos_hormonal'],
  },
  {
    id: 'calorie_dense_wholesome',
    title: 'Healthy Calorie Booster Snack',
    icon: '🥜',
    description: 'Add soaked nuts, seeds, banana smoothie, or peanut butter between meals.',
    targetText: '+300 clean kcal',
    goals: ['gain_weight', 'gain_muscle', 'athletic_endurance'],
  },
]

/** Look up a human-readable label for a preference select option. */
export function getOptionLabel(options: SelectOption[], value?: string): string {
  if (!value) return options[0]?.label ?? 'Not set'
  return options.find((o) => o.value === value)?.label ?? value
}

/** Convert feet + inches to centimeters. */
export function feetInchesToCm(feet: number, inches: number): number {
  const totalInches = Math.max(0, feet) * 12 + Math.max(0, inches)
  return Math.round(totalInches * 2.54 * 10) / 10
}

/** Convert pounds to kilograms. */
export function lbsToKg(lbs: number): number {
  return Math.round(lbs * 0.45359237 * 10) / 10
}

/** Calculate Body Mass Index (BMI) from weight in kg and height in cm. */
export function calculateBMI(weightStr?: string | number | null, heightStr?: string | number | null): number | null {
  const weight = Number(weightStr)
  const heightCm = Number(heightStr)
  if (!Number.isFinite(weight) || !Number.isFinite(heightCm) || weight <= 0 || heightCm <= 0) {
    return null
  }
  const heightM = heightCm / 100
  const bmi = weight / (heightM * heightM)
  return Math.round(bmi * 10) / 10
}

/** Return BMI clinical category and Tailwind badge colors for WHO or Asian/Indian cutoffs. */
export function getBMICategory(
  bmi: number,
  standard: BmiStandard = 'who',
): { label: string; badgeClass: string; summary: string } {
  const overweightCutoff = standard === 'asian' ? 23 : 25
  const obeseCutoff = standard === 'asian' ? 25 : 30

  if (bmi < 18.5) {
    return {
      label: 'Underweight',
      badgeClass: 'bg-sky-100 text-sky-800 border-sky-200',
      summary: 'Clean calorie surplus + strength nourishment can build healthy weight.',
    }
  }
  if (bmi < overweightCutoff) {
    return {
      label: 'Healthy',
      badgeClass: 'bg-emerald-100 text-emerald-800 border-emerald-200',
      summary: 'Within optimal healthy body range — focus on strength & balanced nutrients.',
    }
  }
  if (bmi < obeseCutoff) {
    return {
      label: 'Overweight',
      badgeClass: 'bg-amber-100 text-amber-800 border-amber-200',
      summary: 'A gentle calorie deficit + protein & daily walking works effectively.',
    }
  }
  return {
    label: 'Obese',
    badgeClass: 'bg-rose-100 text-rose-800 border-rose-200',
    summary: 'Steady sustainable deficit + whole foods & daily steps helps steadily.',
  }
}

/** Compute healthy weight range (kg) for a given height (cm). */
export function getHealthyWeightRange(
  heightStr?: string | number | null,
  standard: BmiStandard = 'who',
): { minKg: number; maxKg: number } | null {
  const heightCm = Number(heightStr)
  if (!Number.isFinite(heightCm) || heightCm <= 0) return null
  const heightM = heightCm / 100
  const maxBmi = standard === 'asian' ? 22.9 : 24.9
  return {
    minKg: Math.round(18.5 * heightM * heightM * 10) / 10,
    maxKg: Math.round(maxBmi * heightM * heightM * 10) / 10,
  }
}

const ACTIVITY_MULTIPLIERS: Record<string, number> = {
  sedentary: 1.2,
  light: 1.375,
  moderate: 1.55,
  active: 1.725,
  very_active: 1.9,
}

/**
 * Calculate Basal Metabolic Rate (BMR) via Mifflin-St Jeor equation.
 */
export function calculateBMR(params: {
  age?: string | number | null
  weight?: string | number | null
  height?: string | number | null
  gender?: string
}): number | null {
  const age = Number(params.age)
  const weight = Number(params.weight)
  const height = Number(params.height)

  if (!Number.isFinite(age) || !Number.isFinite(weight) || !Number.isFinite(height)) {
    return null
  }
  if (age <= 0 || weight <= 0 || height <= 0) {
    return null
  }

  let genderOffset = -78 // neutral midpoint when gender is unspecified
  if (params.gender === 'male') genderOffset = 5
  else if (params.gender === 'female') genderOffset = -161

  return Math.round(10 * weight + 6.25 * height - 5 * age + genderOffset)
}

function getGoalCalorieAdjustment(healthGoal?: string, goalPace?: string): number {
  const paceEntry = GOAL_PACE_OPTIONS.find((p) => p.value === goalPace)
  if (healthGoal === 'lose_weight') {
    return -(paceEntry ? paceEntry.deltaKcal : 400)
  }
  if (healthGoal === 'gain_weight') {
    return paceEntry ? paceEntry.deltaKcal : 400
  }
  if (healthGoal === 'gain_muscle') {
    return paceEntry ? Math.round(paceEntry.deltaKcal * 0.75) : 300
  }
  if (healthGoal === 'athletic_endurance') {
    return 250
  }
  if (healthGoal === 'body_recomp') {
    return -100
  }
  return 0
}

/**
 * Estimate recommended daily calorie intake using the Mifflin-St Jeor equation
 * adjusted for activity level, health goal, and pace.
 */
export function estimateDailyCalories(params: {
  age?: string | number | null
  weight?: string | number | null
  height?: string | number | null
  gender?: string
  activityLevel?: string
  healthGoal?: string
  goalPace?: string
}): number | null {
  const bmr = calculateBMR(params)
  if (bmr === null) return null

  const multiplier = ACTIVITY_MULTIPLIERS[params.activityLevel || ''] ?? 1.375
  const tdee = bmr * multiplier
  const delta = getGoalCalorieAdjustment(params.healthGoal, params.goalPace)
  const target = tdee + delta
  const safeFloor = params.gender === 'male' ? 1400 : 1200

  return Math.max(safeFloor, Math.round(target / 10) * 10)
}

export interface MealAllocation {
  slot: string
  icon: string
  timeHint: string
  calories: number
  proteinG: number
  pct: number
}

export interface NutritionBlueprint {
  bmi: number | null
  bmiCategory: { label: string; badgeClass: string; summary: string } | null
  healthyWeightRange: { minKg: number; maxKg: number } | null
  bmr: number | null
  tdee: number | null
  recommendedCalories: number | null
  calorieDelta: number
  waterLiters: number | null
  macros: {
    proteinG: number
    carbsG: number
    fatG: number
    fiberG: number
    proteinPct: number
    carbsPct: number
    fatPct: number
  } | null
  mealSplit: MealAllocation[]
  estimatedWeeksToTarget: number | null
  weeklyChangeKg: number | null
  recommendedHabitIds: string[]
  tips: string[]
}

export function buildNutritionBlueprint(params: {
  age?: string | number | null
  weight?: string | number | null
  height?: string | number | null
  targetWeight?: string | number | null
  gender?: string
  activityLevel?: string
  dietaryPreference?: string
  healthGoal?: string
  goalPace?: string
  eatingHabit?: string
  bmiStandard?: BmiStandard | string
  customCalorieGoal?: string | number | null
}): NutritionBlueprint {
  const standard: BmiStandard = params.bmiStandard === 'asian' ? 'asian' : 'who'
  const weight = Number(params.weight)
  const targetWeight = Number(params.targetWeight)
  const bmi = calculateBMI(params.weight, params.height)
  const bmiCategory = bmi !== null ? getBMICategory(bmi, standard) : null
  const healthyWeightRange = getHealthyWeightRange(params.height, standard)

  const bmr = calculateBMR(params)
  const multiplier = ACTIVITY_MULTIPLIERS[params.activityLevel || ''] ?? 1.375
  const tdee = bmr !== null ? Math.round((bmr * multiplier) / 10) * 10 : null
  const estimatedCalories = estimateDailyCalories(params)

  const customCal = Number(params.customCalorieGoal)
  const recommendedCalories =
    Number.isFinite(customCal) && customCal >= 500 && customCal <= 10000
      ? Math.round(customCal)
      : estimatedCalories

  const calorieDelta =
    recommendedCalories !== null && tdee !== null ? recommendedCalories - tdee : 0

  // Hydration target: ~35ml/kg + activity bonus
  let waterLiters: number | null = null
  if (Number.isFinite(weight) && weight > 0) {
    const activityBonus =
      params.activityLevel === 'active' || params.activityLevel === 'very_active'
        ? 0.5
        : params.activityLevel === 'moderate'
        ? 0.3
        : 0
    waterLiters = Math.round((weight * 0.035 + activityBonus) * 10) / 10
  }

  // Macro calculation
  let macros: NutritionBlueprint['macros'] = null
  if (recommendedCalories !== null) {
    const validWeight = Number.isFinite(weight) && weight > 0 ? weight : 65
    let proteinPerKg = 1.2
    let fatPct = 28

    if (params.healthGoal === 'gain_muscle' || params.healthGoal === 'body_recomp') {
      proteinPerKg = 1.8
      fatPct = 25
    } else if (params.healthGoal === 'lose_weight') {
      proteinPerKg = 1.5
      fatPct = 28
    } else if (params.healthGoal === 'gain_weight') {
      proteinPerKg = 1.5
      fatPct = 27
    } else if (params.healthGoal === 'manage_blood_sugar' || params.healthGoal === 'pcos_hormonal') {
      proteinPerKg = 1.4
      fatPct = 33
    } else if (params.healthGoal === 'heart_health') {
      proteinPerKg = 1.3
      fatPct = 25
    }

    if (params.dietaryPreference === 'keto') {
      fatPct = 62
    }

    const proteinG = Math.min(
      Math.round((recommendedCalories * 0.38) / 4),
      Math.max(45, Math.round(validWeight * proteinPerKg)),
    )
    const fatG = Math.max(30, Math.round((recommendedCalories * (fatPct / 100)) / 9))
    const remainingCals = Math.max(80, recommendedCalories - proteinG * 4 - fatG * 9)
    const carbsG =
      params.dietaryPreference === 'keto'
        ? Math.min(50, Math.round(remainingCals / 4))
        : Math.round(remainingCals / 4)

    const proteinPct = Math.round(((proteinG * 4) / recommendedCalories) * 100)
    const actualFatPct = Math.round(((fatG * 9) / recommendedCalories) * 100)
    const carbsPct = Math.max(5, 100 - proteinPct - actualFatPct)
    const fiberG = Math.max(22, Math.round((recommendedCalories / 1000) * 14))

    macros = {
      proteinG,
      carbsG,
      fatG,
      fiberG,
      proteinPct,
      carbsPct,
      fatPct: actualFatPct,
    }
  }

  // Meal split according to eating habit
  const mealSplit: MealAllocation[] = []
  if (recommendedCalories !== null && macros !== null) {
    const habit = params.eatingHabit || 'balanced_3_meals'
    const templates: Record<string, Array<{ slot: string; icon: string; timeHint: string; pct: number }>> = {
      frequent_5_meals: [
        { slot: 'Breakfast', icon: '☀️', timeHint: '8:00 AM', pct: 22 },
        { slot: 'Mid-Morning', icon: '🍌', timeHint: '11:00 AM', pct: 13 },
        { slot: 'Lunch', icon: '🍛', timeHint: '1:30 PM', pct: 27 },
        { slot: 'Evening Fuel', icon: '🥜', timeHint: '5:00 PM', pct: 15 },
        { slot: 'Dinner', icon: '🥗', timeHint: '8:00 PM', pct: 23 },
      ],
      if_16_8: [
        { slot: 'First Meal (Break Fast)', icon: '🕛', timeHint: '12:00 PM', pct: 40 },
        { slot: 'Afternoon Snack', icon: '🥤', timeHint: '4:00 PM', pct: 20 },
        { slot: 'Closing Dinner', icon: '🌙', timeHint: '7:30 PM', pct: 40 },
      ],
      early_dinner: [
        { slot: 'Hearty Breakfast', icon: '☀️', timeHint: '8:00 AM', pct: 32 },
        { slot: 'Wholesome Lunch', icon: '🍛', timeHint: '1:00 PM', pct: 35 },
        { slot: 'Evening Snack', icon: '🍵', timeHint: '4:30 PM', pct: 13 },
        { slot: 'Light Early Dinner', icon: '🌙', timeHint: '7:15 PM', pct: 20 },
      ],
      pre_post_workout: [
        { slot: 'Morning Meal', icon: '☀️', timeHint: '8:00 AM', pct: 24 },
        { slot: 'Lunch', icon: '🍛', timeHint: '1:00 PM', pct: 28 },
        { slot: 'Pre/Post Workout', icon: '🏋️', timeHint: '5:30 PM', pct: 22 },
        { slot: 'Recovery Dinner', icon: '🍗', timeHint: '8:30 PM', pct: 26 },
      ],
      balanced_3_meals: [
        { slot: 'Breakfast', icon: '☀️', timeHint: '8:30 AM', pct: 25 },
        { slot: 'Lunch', icon: '🍛', timeHint: '1:30 PM', pct: 35 },
        { slot: 'Evening Snack', icon: '🍎', timeHint: '5:00 PM', pct: 12 },
        { slot: 'Dinner', icon: '🌙', timeHint: '8:00 PM', pct: 28 },
      ],
    }

    const chosen = templates[habit] ?? templates.balanced_3_meals
    for (const item of chosen) {
      mealSplit.push({
        slot: item.slot,
        icon: item.icon,
        timeHint: item.timeHint,
        pct: item.pct,
        calories: Math.round((recommendedCalories * item.pct) / 100),
        proteinG: Math.round((macros.proteinG * item.pct) / 100),
      })
    }
  }

  // Weeks to target weight (7700 kcal ~ 1 kg body weight)
  let estimatedWeeksToTarget: number | null = null
  let weeklyChangeKg: number | null = null
  if (
    Number.isFinite(weight) &&
    weight > 0 &&
    Number.isFinite(targetWeight) &&
    targetWeight > 0 &&
    Math.abs(targetWeight - weight) >= 0.3 &&
    calorieDelta !== 0
  ) {
    weeklyChangeKg = Math.round(((calorieDelta * 7) / 7700) * 100) / 100
    const diffKg = targetWeight - weight
    if ((diffKg > 0 && weeklyChangeKg > 0) || (diffKg < 0 && weeklyChangeKg < 0)) {
      estimatedWeeksToTarget = Math.max(1, Math.round(Math.abs(diffKg / weeklyChangeKg)))
    }
  }

  const goalKey = params.healthGoal || ''
  const recommendedHabitIds = HABIT_CATALOG.filter((h) => h.goals.includes(goalKey))
    .slice(0, 5)
    .map((h) => h.id)
  if (recommendedHabitIds.length < 4) {
    for (const fallbackId of ['hydrate_target', 'protein_target', 'steps_8k', 'sleep_7h']) {
      if (!recommendedHabitIds.includes(fallbackId)) recommendedHabitIds.push(fallbackId)
    }
  }

  const tips: string[] = []
  if (bmiCategory?.label === 'Underweight' || goalKey === 'gain_weight') {
    tips.push('Prioritize nutrient-dense calories: soaked almonds, peanut butter, banana oats smoothies, paneer/eggs, and healthy ghee.')
    tips.push('Eat 5 smaller meals across the day so hitting a calorie surplus feels comfortable rather than bloated.')
  } else if (goalKey === 'lose_weight' || bmiCategory?.label === 'Overweight' || bmiCategory?.label === 'Obese') {
    tips.push('Start lunch and dinner with fiber/salad + protein first to increase fullness on fewer calories.')
    tips.push('Eliminate liquid calories (sweetened coffee, packaged juices, soda) for effortless fat loss.')
  } else if (goalKey === 'gain_muscle' || goalKey === 'body_recomp') {
    tips.push('Spread protein evenly across 3–5 meals (25–35g per meal) alongside 3–4 days/week of resistance training.')
  } else if (goalKey === 'manage_blood_sugar' || goalKey === 'pcos_hormonal') {
    tips.push('Pair carbohydrates with protein/healthy fats and take a 10–15 minute walk after meals to smooth glucose spikes.')
  } else {
    tips.push('Keep 80% of meals minimally processed whole foods and stay consistent with daily hydration and movement.')
  }

  if (params.dietaryPreference === 'vegetarian' || params.dietaryPreference === 'vegan') {
    tips.push('Combine legumes + whole grains (dal + rice, chickpeas + roti, tofu/soy + quinoa) for complete amino acids.')
  }

  return {
    bmi,
    bmiCategory,
    healthyWeightRange,
    bmr,
    tdee,
    recommendedCalories,
    calorieDelta,
    waterLiters,
    macros,
    mealSplit,
    estimatedWeeksToTarget,
    weeklyChangeKg,
    recommendedHabitIds,
    tips,
  }
}

export interface FoodGoalFitResult {
  fitLevel: 'great' | 'moderate' | 'caution'
  caloriesPctOfDaily: number
  proteinPctOfDaily: number | null
  headline: string
  advice: string
}

/**
 * Evaluate how a scanned food or meal fits the user's personalized calorie & body goal.
 */
export function evaluateFoodGoalFit(
  food: {
    caloriesKcal: number
    proteinG?: number | null
    sugarsG?: number | null
    fiberG?: number | null
  },
  blueprint: NutritionBlueprint,
  healthGoal?: string,
): FoodGoalFitResult | null {
  const dailyCal = blueprint.recommendedCalories
  if (!dailyCal || !Number.isFinite(food.caloriesKcal) || food.caloriesKcal <= 0) {
    return null
  }

  const calPct = Math.round((food.caloriesKcal / dailyCal) * 100)
  const proteinG = food.proteinG ?? 0
  const sugarsG = food.sugarsG ?? 0
  const proteinPct = blueprint.macros?.proteinG
    ? Math.round((proteinG / blueprint.macros.proteinG) * 100)
    : null

  const goal = healthGoal || 'maintain'

  if (goal === 'lose_weight') {
    if (calPct > 35 || (sugarsG > 15 && proteinG < 5)) {
      return {
        fitLevel: 'caution',
        caloriesPctOfDaily: calPct,
        proteinPctOfDaily: proteinPct,
        headline: `Uses ${calPct}% of your ${dailyCal} kcal fat-loss budget`,
        advice: 'Calorie- or sugar-dense for weight loss — consider a smaller portion or pairing with high-fiber salad/protein.',
      }
    }
    if (proteinG >= 10 || calPct <= 20) {
      return {
        fitLevel: 'great',
        caloriesPctOfDaily: calPct,
        proteinPctOfDaily: proteinPct,
        headline: `Smart fit: ${calPct}% of daily calories${proteinPct ? ` • ${proteinPct}% protein goal` : ''}`,
        advice: 'Fits comfortably into your calorie-deficit plan while supporting satiety.',
      }
    }
  }

  if (goal === 'gain_weight' || goal === 'gain_muscle') {
    if (food.caloriesKcal >= 300 && proteinG >= 10) {
      return {
        fitLevel: 'great',
        caloriesPctOfDaily: calPct,
        proteinPctOfDaily: proteinPct,
        headline: `Strong fuel: ${food.caloriesKcal} kcal (${calPct}% target) + ${Math.round(proteinG)}g protein`,
        advice: 'Great energy & protein boost toward your healthy weight/muscle surplus.',
      }
    }
    if (sugarsG > 20 && proteinG < 4) {
      return {
        fitLevel: 'moderate',
        caloriesPctOfDaily: calPct,
        proteinPctOfDaily: proteinPct,
        headline: `${calPct}% of ${dailyCal} kcal goal (mostly fast sugar)`,
        advice: 'Even when gaining weight, pair with protein (milk, nuts, eggs, or paneer) for clean mass instead of empty sugar.',
      }
    }
  }

  return {
    fitLevel: sugarsG > 18 && proteinG < 4 ? 'moderate' : 'great',
    caloriesPctOfDaily: calPct,
    proteinPctOfDaily: proteinPct,
    headline: `${calPct}% of your ${dailyCal} kcal daily target${proteinPct ? ` • ${proteinPct}% protein` : ''}`,
    advice:
      sugarsG > 18 && proteinG < 4
        ? 'Watch added sugars so your remaining meals stay nutrient-rich.'
        : 'Balances cleanly within your daily nutritional allowance.',
  }
}
