import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import Home from '../pages/Home'
import { ThemeProvider } from '../contexts/ThemeContext'

vi.mock('../contexts/AuthContext', () => ({
  useAuth: () => ({
    user: null,
    loading: false,
  }),
}))

vi.mock('../hooks/useUserPreferences', () => ({
  useUserPreferences: () => ({
    values: {
      name: '',
      age: '26',
      weight: '70',
      height: '175',
      gender: 'male',
      activityLevel: 'moderate',
      dietaryPreference: 'vegetarian',
      healthGoal: 'lose_weight',
      goalPace: 'steady',
      targetWeight: '65',
      dailyCalorieGoal: '',
      eatingHabit: 'balanced_3_meals',
      dailyHabits: ['hydrate_target'],
      bmiStandard: 'who',
      allergiesNotes: '',
      conditions: [],
    },
    hydrating: false,
    save: vi.fn(),
    serverBacked: false,
  }),
}))

describe('Home UI/UX Redesign & Light/Dark Theme', () => {
  beforeEach(() => {
    localStorage.clear()
    document.documentElement.classList.remove('dark')
  })

  it('renders Today at a Glance summary card, +1 Water counter, and 2x2 action grid', () => {
    render(
      <ThemeProvider>
        <MemoryRouter>
          <Home />
        </MemoryRouter>
      </ThemeProvider>,
    )

    expect(screen.getByText(/Today at a Glance/i)).toBeInTheDocument()
    expect(screen.getByText(/BMI 22\.9/i)).toBeInTheDocument()
    expect(screen.getByText('Scan a Product')).toBeInTheDocument()
    expect(screen.getByText('Snap Food Photo')).toBeInTheDocument()
    expect(screen.getByText('Analyze My Plate')).toBeInTheDocument()
    expect(screen.getByText('AI Food Nutrition')).toBeInTheDocument()
    expect(screen.getByText('Voice Log Meal')).toBeInTheDocument()

    // Tap +1 Water button
    const waterBtn = screen.getByRole('button', { name: /\+1 Water/i })
    fireEvent.click(waterBtn)
    expect(screen.getByText(/1\//)).toBeInTheDocument()
  })

  it('toggles dark class on documentElement and persists theme choice', () => {
    render(
      <ThemeProvider>
        <MemoryRouter>
          <Home />
        </MemoryRouter>
      </ThemeProvider>,
    )

    const toggleBtn = screen.getByRole('button', { name: /Toggle theme/i })
    expect(document.documentElement.classList.contains('dark')).toBe(false)

    fireEvent.click(toggleBtn)
    expect(document.documentElement.classList.contains('dark')).toBe(true)
    expect(localStorage.getItem('foodai_theme')).toBe('dark')

    fireEvent.click(toggleBtn)
    expect(document.documentElement.classList.contains('dark')).toBe(false)
    expect(localStorage.getItem('foodai_theme')).toBe('light')
  })
})
