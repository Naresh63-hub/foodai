import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  ArrowLeftRight,
  Camera,
  ChevronRight,
  Compass,
  Droplets,
  Flame,
  KeyRound,
  Mic,
  Microscope,
  Moon,
  Package,
  Scale,
  ScanLine,
  Search,
  Settings,
  Smartphone,
  Sparkles,
  Sun,
  User,
  Utensils,
} from 'lucide-react'
import SafeAreaView from '../components/SafeAreaView'
import { QUICK_SAMPLE_PRESETS } from '../constants'
import demoProductsData from '../constants/demoProducts.json'
import { getScanHistory } from '../api/food'
import VoiceMealLoggerModal from '../components/VoiceMealLoggerModal'
import { SkeletonRecentScans } from '../components/Skeleton'
import { useAuth } from '../contexts/AuthContext'
import { useTheme } from '../contexts/ThemeContext'
import InstallAppModal from '../components/InstallAppModal'
import { triggerHaptic } from '../utils/haptics'
import { useUserPreferences } from '../hooks/useUserPreferences'
import {
  buildNutritionBlueprint,
  getOptionLabel,
  HEALTH_GOAL_OPTIONS,
} from '../utils/healthMetrics'

const demoProducts = demoProductsData as Record<string, any>

function getGreeting() {
  const hour = new Date().getHours()
  if (hour >= 5 && hour < 12) return 'Good morning'
  if (hour >= 12 && hour < 17) return 'Good afternoon'
  if (hour >= 17 && hour < 22) return 'Good evening'
  return 'Good night'
}

const RECENT_SCANS_CACHE_KEY = 'foodai_recent_scans_cache'

function readCachedScans(): any[] {
  try {
    const raw = localStorage.getItem(RECENT_SCANS_CACHE_KEY)
    const parsed = raw ? JSON.parse(raw) : []
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

function getTodayDateKey() {
  return new Date().toISOString().split('T')[0]
}

function readTodaySummaryMetrics(): { mealsLogged: number; waterGlasses: number; habitsDone: number } {
  const dateKey = getTodayDateKey()
  let mealsLogged = 0
  let waterGlasses = 0
  let habitsDone = 0
  try {
    const mealsRaw = localStorage.getItem(`foodai_daily_log_${dateKey}`)
    const meals = mealsRaw ? JSON.parse(mealsRaw) : []
    if (Array.isArray(meals)) mealsLogged = meals.length
  } catch {}
  try {
    const habitsRaw = localStorage.getItem(`foodai_daily_habits_${dateKey}`)
    const parsed = habitsRaw ? JSON.parse(habitsRaw) : {}
    if (typeof parsed.waterGlasses === 'number') waterGlasses = parsed.waterGlasses
    if (Array.isArray(parsed.completedIds)) habitsDone = parsed.completedIds.length
  } catch {}
  return { mealsLogged, waterGlasses, habitsDone }
}

export default function Home() {
  const navigate = useNavigate()
  const { user } = useAuth()
  const { isDark, toggleTheme } = useTheme()
  const [recentScans, setRecentScans] = useState<any[]>(() => readCachedScans().slice(0, 4))
  const [loadingScans, setLoadingScans] = useState(false)
  const [isVoiceModalOpen, setIsVoiceModalOpen] = useState(false)
  const [showInstallModal, setShowInstallModal] = useState(false)
  const [todaySummary, setTodaySummary] = useState(() => readTodaySummaryMetrics())
  const { values: prefs } = useUserPreferences()

  const blueprint = useMemo(
    () =>
      buildNutritionBlueprint({
        age: prefs.age,
        weight: prefs.weight,
        height: prefs.height,
        targetWeight: prefs.targetWeight,
        gender: prefs.gender,
        activityLevel: prefs.activityLevel,
        dietaryPreference: prefs.dietaryPreference,
        healthGoal: prefs.healthGoal,
        goalPace: prefs.goalPace,
        eatingHabit: prefs.eatingHabit,
        bmiStandard: prefs.bmiStandard,
        customCalorieGoal: prefs.dailyCalorieGoal,
      }),
    [prefs],
  )

  const greetingText = getGreeting()

  useEffect(() => {
    setTodaySummary(readTodaySummaryMetrics())
  }, [isVoiceModalOpen])

  useEffect(() => {
    if (!user) {
      setRecentScans([])
      setLoadingScans(false)
      return
    }
    const cached = readCachedScans()
    if (cached.length > 0) {
      setRecentScans(cached.slice(0, 4))
      setLoadingScans(false)
    }
    getScanHistory()
      .then((res) => {
        if (Array.isArray(res)) {
          setRecentScans(res.slice(0, 4))
          try {
            localStorage.setItem(RECENT_SCANS_CACHE_KEY, JSON.stringify(res))
          } catch {}
        }
      })
      .catch(() => {})
      .finally(() => {
        setLoadingScans(false)
      })
  }, [user])

  const handleQuickPreset = (barcode: string) => {
    triggerHaptic('light')
    const demoData = demoProducts[barcode]
    if (demoData) {
      navigate(`/results/${barcode}`, { state: { result: demoData } })
    } else {
      navigate(`/results/${barcode}`)
    }
  }

  const handleQuickAddWater = () => {
    triggerHaptic('light')
    const dateKey = getTodayDateKey()
    const storageKey = `foodai_daily_habits_${dateKey}`
    try {
      const raw = localStorage.getItem(storageKey)
      const parsed = raw ? JSON.parse(raw) : { completedIds: [], waterGlasses: 0 }
      const nextGlasses = Math.min(20, (typeof parsed.waterGlasses === 'number' ? parsed.waterGlasses : 0) + 1)
      localStorage.setItem(
        storageKey,
        JSON.stringify({
          completedIds: Array.isArray(parsed.completedIds) ? parsed.completedIds : [],
          waterGlasses: nextGlasses,
        }),
      )
      setTodaySummary((prev) => ({ ...prev, waterGlasses: nextGlasses }))
    } catch {}
  }

  const waterTargetGlasses = blueprint.waterLiters
    ? Math.max(6, Math.round((blueprint.waterLiters * 1000) / 250))
    : 8

  return (
    <SafeAreaView>
      <div className="px-4 sm:px-5 py-5 pb-36 max-w-md mx-auto w-full box-border space-y-5">
        {/* Top Navigation Bar */}
        <div className="flex items-center justify-between gap-2">
          <div className="inline-flex items-center gap-2 min-w-0">
            <img
              src="/icon-192.png"
              alt="FoodAI Logo"
              className="w-9 h-9 rounded-xl shadow-xs border border-emerald-100 object-contain shrink-0 select-none"
            />
            <span className="font-black text-gray-950 text-base tracking-tight">
              Food<span className="text-emerald-600">AI</span>
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                triggerHaptic('selection')
                toggleTheme()
              }}
              className="w-8 h-8 rounded-full bg-white border border-gray-200 flex items-center justify-center text-gray-700 hover:border-emerald-300 shadow-xs transition-all active:scale-95 tap-press"
              title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              aria-label="Toggle theme"
            >
              {isDark ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-700" />}
            </button>

            <button
              type="button"
              onClick={() => {
                triggerHaptic('light')
                setShowInstallModal(true)
              }}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-xs font-bold border border-emerald-200 shadow-xs transition-all active:scale-95 tap-press"
              title="Install FoodAI or Download Android APK"
            >
              <Smartphone className="w-3.5 h-3.5" />
              <span>Get App</span>
            </button>

            {user ? (
              <Link
                to="/profile"
                onClick={() => triggerHaptic('selection')}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full bg-white hover:bg-gray-50 border border-gray-200 text-xs font-bold text-gray-800 shadow-xs hover:border-emerald-300 transition-all active:scale-95 group tap-press"
                title="Profile & Settings"
                aria-label="Profile and Settings"
              >
                <User className="w-3.5 h-3.5 text-emerald-600" />
                <span className="max-w-[72px] truncate">
                  {user.displayName || user.email?.split('@')[0] || 'Profile'}
                </span>
                <Settings className="w-3 h-3 text-gray-400 group-hover:text-gray-600" />
              </Link>
            ) : (
              <>
                <Link
                  to="/profile"
                  onClick={() => triggerHaptic('selection')}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full bg-white hover:bg-gray-50 border border-gray-200 text-xs font-bold text-gray-700 shadow-xs hover:border-emerald-300 transition-all active:scale-95 tap-press"
                  title="Profile & Settings"
                  aria-label="Profile and Settings"
                >
                  <Settings className="w-3.5 h-3.5 text-gray-600" />
                  <span>Settings</span>
                </Link>
                <Link
                  to="/login"
                  onClick={() => triggerHaptic('light')}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full bg-emerald-600 hover:bg-emerald-700 text-xs font-extrabold text-white shadow-xs transition-all active:scale-95 tap-press"
                >
                  <KeyRound className="w-3.5 h-3.5" />
                  <span>Sign In</span>
                </Link>
              </>
            )}
          </div>
        </div>

        {/* Hero Greeting & Search */}
        <div>
          <p className="text-xs font-bold text-emerald-700 dark:text-emerald-400 mb-1">
            {greetingText}{user?.displayName ? `, ${user.displayName.split(' ')[0]}` : ''}
          </p>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-gray-900 leading-tight">
            Know What You&apos;re Eating
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-gray-600 leading-relaxed">
            Scan food labels, cosmetics, and tablet strips with personalized BMI &amp; calorie intelligence.
          </p>

          <Link
            to="/explore"
            onClick={() => triggerHaptic('selection')}
            className="mt-3 flex items-center justify-between px-3.5 py-2.5 rounded-2xl bg-white border border-gray-200/90 shadow-xs hover:border-emerald-300 hover:shadow-sm transition-all group tap-press"
          >
            <div className="flex items-center gap-2 text-gray-400 text-xs min-w-0">
              <Search className="w-4 h-4 shrink-0 text-gray-400" />
              <span className="group-hover:text-gray-600 transition-colors truncate">
                Search 10k+ foods, brands, ingredients...
              </span>
            </div>
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200/60 shrink-0 ml-2">
              Explore
            </span>
          </Link>
        </div>

        {/* 1. TODAY AT A GLANCE SUMMARY CARD */}
        <section
          aria-label="Today at a Glance"
          className="rounded-3xl bg-white shadow-card border border-gray-100 p-4 space-y-3"
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <div className="w-8 h-8 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 flex items-center justify-center shrink-0">
                <Scale className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-black uppercase tracking-wider text-gray-900">
                  Today at a Glance
                </p>
                <p className="text-xs text-gray-500 truncate">
                  {blueprint.bmi !== null && blueprint.bmiCategory
                    ? `BMI ${blueprint.bmi} (${blueprint.bmiCategory.label}) · ${getOptionLabel(HEALTH_GOAL_OPTIONS, prefs.healthGoal)}`
                    : 'Set height & weight to unlock BMI & Calorie budget'}
                </p>
              </div>
            </div>
            <Link
              to="/planner"
              className="text-xs font-extrabold text-emerald-700 dark:text-emerald-400 hover:underline shrink-0 inline-flex items-center gap-0.5"
            >
              <span>Planner</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-3 gap-2">
            <Link
              to="/planner"
              className="rounded-2xl bg-gray-50 border border-gray-100 p-2.5 text-center hover:border-emerald-300 transition-colors"
            >
              <div className="flex items-center justify-center gap-1 text-xs font-bold text-orange-600">
                <Flame className="w-3.5 h-3.5" />
                <span>Target</span>
              </div>
              <p className="text-sm font-black text-gray-900 mt-0.5">
                {blueprint.recommendedCalories ? `${blueprint.recommendedCalories}` : 'Set'}
              </p>
              <p className="text-[11px] text-gray-500">kcal/day</p>
            </Link>

            <button
              type="button"
              onClick={handleQuickAddWater}
              className="rounded-2xl bg-sky-50/70 dark:bg-sky-950/40 border border-sky-200/80 dark:border-sky-800 p-2.5 text-center hover:bg-sky-100/70 transition-colors active:scale-95"
              title="Tap to add 1 glass of water"
            >
              <div className="flex items-center justify-center gap-1 text-xs font-bold text-sky-700 dark:text-sky-300">
                <Droplets className="w-3.5 h-3.5" />
                <span>+1 Water</span>
              </div>
              <p className="text-sm font-black text-gray-900 mt-0.5">
                {todaySummary.waterGlasses}/{waterTargetGlasses}
              </p>
              <p className="text-[11px] text-gray-500">glasses</p>
            </button>

            <Link
              to="/tracker"
              className="rounded-2xl bg-gray-50 border border-gray-100 p-2.5 text-center hover:border-emerald-300 transition-colors"
            >
              <div className="flex items-center justify-center gap-1 text-xs font-bold text-emerald-700 dark:text-emerald-400">
                <Utensils className="w-3.5 h-3.5" />
                <span>Logged</span>
              </div>
              <p className="text-sm font-black text-gray-900 mt-0.5">
                {todaySummary.mealsLogged}
              </p>
              <p className="text-[11px] text-gray-500">meals today</p>
            </Link>
          </div>
        </section>

        {/* 2. PRIMARY HERO CTA + 2x2 COMPACT ACTION GRID */}
        <div className="space-y-2.5">
          <Link
            to="/scan"
            onClick={() => triggerHaptic('medium')}
            className="flex items-center justify-between w-full rounded-3xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 active:scale-[0.98] text-white p-4 sm:p-5 shadow-soft transition-all duration-200 tap-press hover:shadow-lg"
          >
            <div className="flex items-center gap-3.5 min-w-0">
              <div className="w-12 h-12 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center shrink-0">
                <ScanLine className="w-6 h-6 text-white" />
              </div>
              <div className="text-left min-w-0">
                <p className="font-extrabold text-lg leading-tight truncate">Scan a Product</p>
                <p className="text-xs text-white/85 font-medium truncate">
                  Food barcode, care label, or medicine strip
                </p>
              </div>
            </div>
            <ChevronRight className="w-5 h-5 shrink-0 ml-2 text-white/90" />
          </Link>

          <div className="grid grid-cols-2 gap-2.5">
            <Link
              to="/camera-snap"
              onClick={() => triggerHaptic('medium')}
              className="rounded-2xl bg-white border border-gray-200/80 hover:border-teal-400 p-3.5 shadow-card transition-all active:scale-95 flex items-center gap-2.5 tap-press"
            >
              <div className="w-10 h-10 rounded-xl bg-teal-50 dark:bg-teal-950/60 text-teal-700 dark:text-teal-300 flex items-center justify-center shrink-0">
                <Camera className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-black text-gray-900 truncate">Snap Food Photo</p>
                <p className="text-[11px] text-gray-500 truncate">Vision AI calories</p>
              </div>
            </Link>

            <Link
              to="/plate"
              onClick={() => triggerHaptic('medium')}
              className="rounded-2xl bg-white border border-gray-200/80 hover:border-indigo-400 p-3.5 shadow-card transition-all active:scale-95 flex items-center gap-2.5 tap-press"
            >
              <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 flex items-center justify-center shrink-0">
                <Utensils className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-black text-gray-900 truncate">Analyze My Plate</p>
                <p className="text-[11px] text-gray-500 truncate">Multi-item macros</p>
              </div>
            </Link>

            <Link
              to="/ai-nutrition"
              onClick={() => triggerHaptic('medium')}
              className="rounded-2xl bg-white border border-gray-200/80 hover:border-purple-400 p-3.5 shadow-card transition-all active:scale-95 flex items-center gap-2.5 tap-press"
            >
              <div className="w-10 h-10 rounded-xl bg-purple-50 dark:bg-purple-950/60 text-purple-700 dark:text-purple-300 flex items-center justify-center shrink-0">
                <Sparkles className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-black text-gray-900 truncate">AI Food Nutrition</p>
                <p className="text-[11px] text-gray-500 truncate">Gemini food chat</p>
              </div>
            </Link>

            <button
              type="button"
              onClick={() => {
                triggerHaptic('light')
                setIsVoiceModalOpen(true)
              }}
              className="rounded-2xl bg-white border border-gray-200/80 hover:border-rose-400 p-3.5 shadow-card transition-all active:scale-95 flex items-center gap-2.5 text-left tap-press"
            >
              <div className="w-10 h-10 rounded-xl bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 flex items-center justify-center shrink-0">
                <Mic className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-black text-gray-900 truncate">Voice Log Meal</p>
                <p className="text-[11px] text-gray-500 truncate">Hands-free log</p>
              </div>
            </button>
          </div>
        </div>

        {/* 1-Tap Quick Demo Presets */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-xs font-extrabold uppercase tracking-wider text-gray-700">
              Instant Demo Foods
            </h2>
            <span className="text-xs text-gray-400">Tap to analyze</span>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            {QUICK_SAMPLE_PRESETS.map((p) => (
              <button
                key={p.barcode}
                onClick={() => handleQuickPreset(p.barcode)}
                className="flex flex-col text-left p-3.5 rounded-2xl bg-white shadow-card border border-gray-100 hover:border-emerald-300 hover:shadow-soft transition-all active:scale-95 overflow-hidden tap-press group"
              >
                <div className="flex items-center justify-between w-full gap-1">
                  <span className="text-2xl shrink-0 group-hover:scale-110 transition-transform">{p.icon}</span>
                  <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-gray-100 text-gray-700 truncate max-w-[95px]">
                    {p.tag}
                  </span>
                </div>
                <p className="mt-2 text-xs font-black text-gray-900 truncate w-full">{p.name}</p>
                <p className="text-xs text-gray-500 font-medium truncate w-full">{p.category}</p>
                <div className="mt-1.5 pt-1.5 border-t border-gray-100 flex items-center justify-between text-[11px] w-full">
                  <span className="text-gray-400">Sugar wt%:</span>
                  <span className="font-bold text-pink-600">{p.sugarPct}</span>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Feature Cards Grid including Direct Profile & Health Settings Link */}
        <div className="grid grid-cols-3 gap-2 sm:gap-2.5">
          <Link
            to="/explore"
            onClick={() => triggerHaptic('selection')}
            className="rounded-2xl bg-white border border-purple-100 p-3 shadow-sm hover:border-purple-300 transition-all text-center flex flex-col items-center overflow-hidden min-w-0 tap-press hover:shadow-md"
          >
            <Compass className="w-6 h-6 text-purple-600 shrink-0" />
            <p className="mt-1.5 font-bold text-xs text-gray-900 truncate w-full">Explore</p>
            <p className="text-[11px] text-gray-500 truncate w-full">10k+ items</p>
          </Link>

          <Link
            to="/compare"
            onClick={() => triggerHaptic('selection')}
            className="rounded-2xl bg-white border border-blue-100 p-3 shadow-sm hover:border-blue-300 transition-all text-center flex flex-col items-center overflow-hidden min-w-0 tap-press hover:shadow-md"
          >
            <ArrowLeftRight className="w-6 h-6 text-blue-600 shrink-0" />
            <p className="mt-1.5 font-bold text-xs text-gray-900 truncate w-full">Compare</p>
            <p className="text-[11px] text-gray-500 truncate w-full">Duel items</p>
          </Link>

          <Link
            to="/planner"
            onClick={() => triggerHaptic('selection')}
            className="rounded-2xl bg-white border border-emerald-100 p-3 shadow-sm hover:border-emerald-300 transition-all text-center flex flex-col items-center overflow-hidden min-w-0 tap-press hover:shadow-md"
          >
            <Scale className="w-6 h-6 text-emerald-600 shrink-0" />
            <p className="mt-1.5 font-bold text-xs text-gray-900 truncate w-full">BMI Plan</p>
            <p className="text-[11px] text-gray-500 truncate w-full">Calories &amp; Habits</p>
          </Link>
        </div>

        {/* Scientific Fact of the Day - Food Science Tip */}
        <section
          aria-labelledby="food-science-tip-heading"
          className="relative w-full rounded-2xl bg-amber-50/95 dark:bg-amber-950/30 border border-amber-200/90 dark:border-amber-800/60 p-4 text-xs text-amber-950 dark:text-amber-100 leading-relaxed shadow-xs overflow-hidden box-border"
        >
          <div className="flex items-center gap-2 font-black mb-1.5 text-amber-900 dark:text-amber-300">
            <Microscope className="w-4 h-4 shrink-0" />
            <h2 id="food-science-tip-heading" className="uppercase tracking-wider text-xs font-extrabold m-0 p-0">
              Food Science Tip
            </h2>
          </div>
          <p className="text-xs leading-relaxed break-words opacity-90">
            Ingredients are listed by weight, from highest to lowest. So an ingredient like sugar or oil appearing near the top means it&apos;s more abundant than those listed later — but position alone doesn&apos;t reveal the exact amount.
          </p>
        </section>

        {/* Recent Scans Section */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-xs font-extrabold uppercase tracking-wider text-gray-700">
              Recent Scans
            </h2>
            <Link
              to="/history"
              onClick={() => triggerHaptic('selection')}
              className="text-xs font-bold text-emerald-600 hover:text-emerald-700"
            >
              View all →
            </Link>
          </div>

          {loadingScans ? (
            <SkeletonRecentScans count={3} />
          ) : recentScans.length > 0 ? (
            <div className="space-y-2">
              {recentScans.map((s) => (
                <div
                  key={s.id}
                  onClick={() => handleQuickPreset(s.barcode || String(s.product_id))}
                  className="flex items-center justify-between p-3.5 rounded-2xl bg-white shadow-card border border-gray-100 cursor-pointer hover:border-gray-200 overflow-hidden tap-press"
                >
                  <div className="flex items-center gap-3 min-w-0 flex-1">
                    <Package className="w-5 h-5 text-emerald-600 shrink-0" />
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-bold text-gray-900 truncate">{s.product_name}</p>
                      <p className="text-xs text-gray-400 truncate">{s.brands || 'Product'}</p>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-gray-400 shrink-0 ml-2" />
                </div>
              ))}
            </div>
          ) : (
            <div className="rounded-2xl border-2 border-dashed border-gray-200 bg-gray-50/60 p-6 text-center overflow-hidden">
              <Package className="w-8 h-8 text-gray-400 mx-auto" />
              <p className="text-xs font-bold text-gray-600 mt-2">No recent scans</p>
              <p className="text-xs text-gray-400 mt-0.5">
                Scan a barcode above or try a demo food preset!
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Web Speech API Voice Meal Logger Modal */}
      <VoiceMealLoggerModal
        isOpen={isVoiceModalOpen}
        onClose={() => setIsVoiceModalOpen(false)}
      />

      {/* PWA / Android APK Installation Modal */}
      <InstallAppModal
        isOpen={showInstallModal}
        onClose={() => setShowInstallModal(false)}
      />
    </SafeAreaView>
  )
}
