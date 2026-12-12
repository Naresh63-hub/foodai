import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import BodyPlanner from '../pages/BodyPlanner'
import FoodGoalFitCard from '../components/FoodGoalFitCard'
import {
  buildNutritionBlueprint,
  evaluateFoodGoalFit,
  feetInchesToCm,
  getBMICategory,
  getHealthyWeightRange,
  lbsToKg,
} from '../utils/healthMetrics'

const mockSave = vi.fn()
let mockPreferencesValues: any = {
  name: 'Naresh',
  age: '26',
  weight: '70',
  height: '175',
  targetWeight: '65',
  gender: 'male',
  activityLevel: 'moderate',
  dietaryPreference: 'vegetarian',
  healthGoal: 'lose_weight',
  goalPace: 'steady',
  dailyCalorieGoal: '',
  eatingHabit: 'balanced_3_meals',
  dailyHabits: ['hydrate_target', 'protein_target', 'steps_8k'],
  bmiStandard: 'who',
  allergiesNotes: '',
  conditions: [],
}

vi.mock('../hooks/useUserPreferences', () => ({
  useUserPreferences: () => ({
    values: mockPreferencesValues,
    hydrating: false,
    save: mockSave,
    serverBacked: false,
  }),
}))

vi.mock('sonner', () => ({
  toast: {
    success: vi.fn(),
    info: vi.fn(),
    error: vi.fn(),
  },
}))

describe('Extended BMI, Calorie, Macro & Habit Engine', () => {
  it('supports WHO global and Asian/Indian BMI cutoffs & unit conversions', () => {
    expect(getBMICategory(23.5, 'who').label).toBe('Healthy')
    expect(getBMICategory(23.5, 'asian').label).toBe('Overweight')

    const rangeWho = getHealthyWeightRange(175, 'who')
    const rangeAsian = getHealthyWeightRange(175, 'asian')
    expect(rangeWho).toEqual({ minKg: 56.7, maxKg: 76.3 })
    expect(rangeAsian).toEqual({ minKg: 56.7, maxKg: 70.1 })

    expect(feetInchesToCm(5, 9)).toBe(175.3)
    expect(lbsToKg(154)).toBe(69.9)
  })

  it('builds distinct calorie, macro, meal split and timeline blueprints for Weight Loss vs Weight Gain', () => {
    const lossBlueprint = buildNutritionBlueprint({
      age: 26,
      weight: 80,
      height: 175,
      targetWeight: 72,
      gender: 'male',
      activityLevel: 'moderate',
      dietaryPreference: 'vegetarian',
      healthGoal: 'lose_weight',
      goalPace: 'steady',
      eatingHabit: 'if_16_8',
    })

    const gainBlueprint = buildNutritionBlueprint({
      age: 26,
      weight: 56,
      height: 175,
      targetWeight: 64,
      gender: 'male',
      activityLevel: 'moderate',
      dietaryPreference: 'vegetarian',
      healthGoal: 'gain_weight',
      goalPace: 'steady',
      eatingHabit: 'frequent_5_meals',
    })

    expect(lossBlueprint.recommendedCalories).toBeLessThan(lossBlueprint.tdee!)
    expect(lossBlueprint.calorieDelta).toBe(-450)
    expect(lossBlueprint.mealSplit).toHaveLength(3)
    expect(lossBlueprint.estimatedWeeksToTarget).toBeGreaterThan(0)

    expect(gainBlueprint.recommendedCalories).toBeGreaterThan(gainBlueprint.tdee!)
    expect(gainBlueprint.calorieDelta).toBe(450)
    expect(gainBlueprint.mealSplit).toHaveLength(5)
    expect(gainBlueprint.waterLiters).toBeGreaterThan(2)
  })

  it('evaluates how scanned foods fit weight loss vs weight gain goals', () => {
    const lossBlueprint = buildNutritionBlueprint({
      age: 28,
      weight: 80,
      height: 175,
      gender: 'male',
      activityLevel: 'light',
      healthGoal: 'lose_weight',
      goalPace: 'steady',
    })

    const sugaryDrinkFit = evaluateFoodGoalFit(
      { caloriesKcal: 260, proteinG: 0, sugarsG: 42 },
      lossBlueprint,
      'lose_weight',
    )
    expect(sugaryDrinkFit?.fitLevel).toBe('caution')

    const gainBlueprint = buildNutritionBlueprint({
      age: 24,
      weight: 55,
      height: 175,
      gender: 'male',
      activityLevel: 'moderate',
      healthGoal: 'gain_weight',
      goalPace: 'steady',
    })
    const proteinMealFit = evaluateFoodGoalFit(
      { caloriesKcal: 520, proteinG: 24, sugarsG: 4 },
      gainBlueprint,
      'gain_weight',
    )
    expect(proteinMealFit?.fitLevel).toBe('great')
  })
})

describe('BodyPlanner Page (/planner)', () => {
  beforeEach(() => {
    localStorage.clear()
    mockSave.mockReset().mockResolvedValue('local')
    mockPreferencesValues = {
      name: 'Naresh',
      age: '26',
      weight: '70',
      height: '175',
      targetWeight: '65',
      gender: 'male',
      activityLevel: 'moderate',
      dietaryPreference: 'vegetarian',
      healthGoal: 'lose_weight',
      goalPace: 'steady',
      dailyCalorieGoal: '',
      eatingHabit: 'balanced_3_meals',
      dailyHabits: ['hydrate_target', 'protein_target', 'steps_8k'],
      bmiStandard: 'who',
      allergiesNotes: '',
      conditions: [],
    }
  })

  it('renders BMI, calories, macros, meal schedule, water counter and saves updates', async () => {
    render(
      <MemoryRouter>
        <BodyPlanner />
      </MemoryRouter>,
    )

    expect(screen.getByText('BMI, Calories & Habits')).toBeInTheDocument()
    expect(screen.getByText('22.9')).toBeInTheDocument()
    expect(screen.getByText(/Ideal Weight/i)).toBeInTheDocument()
    expect(screen.getByText(/Daily Nutrients & Meal Split/i)).toBeInTheDocument()

    // Switch to Healthy Weight Gain and check recommended calories rise
    fireEvent.click(screen.getByRole('button', { name: /Healthy Weight Gain/i }))
    expect(screen.getByText(/\+450 kcal vs maintenance/i)).toBeInTheDocument()

    // Increment water intake check-in
    fireEvent.click(screen.getByRole('button', { name: /\+1 Glass/i }))
    expect(screen.getByText(/Today's Water: 1 \//i)).toBeInTheDocument()

    // Save plan
    fireEvent.click(screen.getByRole('button', { name: /Save Plan, Calories & Habits/i }))
    await waitFor(() => {
      expect(mockSave).toHaveBeenCalledWith(
        expect.objectContaining({
          healthGoal: 'gain_weight',
          goalPace: 'steady',
          bmiStandard: 'who',
          dailyHabits: ['hydrate_target', 'protein_target', 'steps_8k'],
        }),
      )
    })
  })
})

describe('FoodGoalFitCard Component', () => {
  it('shows personalized daily calorie percentage when user metrics are configured', () => {
    render(
      <MemoryRouter>
        <FoodGoalFitCard caloriesKcal={350} proteinG={16} sugarsG={4} />
      </MemoryRouter>,
    )

    expect(screen.getByText(/Your Body Goal Fit/i)).toBeInTheDocument()
    expect(screen.getByText(/Daily Target:/i)).toBeInTheDocument()
  })

  it('shows setup prompt when user height/weight are missing', () => {
    mockPreferencesValues = {
      ...mockPreferencesValues,
      age: '',
      weight: '',
      height: '',
      dailyCalorieGoal: '',
    }

    render(
      <MemoryRouter>
        <FoodGoalFitCard caloriesKcal={350} proteinG={16} sugarsG={4} />
      </MemoryRouter>,
    )

    expect(screen.getByText(/See if this fits your BMI & Calorie Goal/i)).toBeInTheDocument()
  })
})
