import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import SafeAreaView from '../components/SafeAreaView'
import { QUICK_SAMPLE_PRESETS } from '../constants'
import demoProductsData from '../constants/demoProducts.json'
import { getScanHistory } from '../api/food'
import VoiceMealLoggerModal from '../components/VoiceMealLoggerModal'
import { SkeletonRecentScans } from '../components/Skeleton'
import { useAuth } from '../contexts/AuthContext'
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
  if (hour >= 5 && hour < 12) return { text: 'Good morning', icon: '☀️' }
  if (hour >= 12 && hour < 17) return { text: 'Good afternoon', icon: '🌤️' }
  if (hour >= 17 && hour < 22) return { text: 'Good evening', icon: '🌆' }
  return { text: 'Good night', icon: '🌙' }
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

export default function Home() {
  const navigate = useNavigate()
  const { user } = useAuth()
  const [recentScans, setRecentScans] = useState<any[]>(() => readCachedScans().slice(0, 4))
  const [loadingScans, setLoadingScans] = useState(false)
  const [isVoiceModalOpen, setIsVoiceModalOpen] = useState(false)
  const [showInstallModal, setShowInstallModal] = useState(false)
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

  const greeting = getGreeting()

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

  return (
    <SafeAreaView>
      <div className="px-4 sm:px-5 py-6 pb-36 max-w-md mx-auto w-full box-border">
        {/* Hero Header */}
        <div className="mb-6">
          <div className="flex items-center justify-between gap-2 mb-2">
            <div className="inline-flex items-center gap-2">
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
                  triggerHaptic('light')
                  setShowInstallModal(true)
                }}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-[11px] font-bold border border-emerald-200 shadow-xs transition-all active:scale-95 tap-press"
                title="Install FoodAI or Download Android APK"
              >
                <span>📱</span>
                <span>Get App</span>
              </button>

              {user ? (
                <Link
                  to="/profile"
                  onClick={() => triggerHaptic('selection')}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white hover:bg-gray-50 border border-gray-200 text-[11px] font-bold text-gray-800 shadow-xs hover:border-emerald-300 transition-all active:scale-95 group tap-press"
                  title="Profile & Settings"
                  aria-label="Profile and Settings"
                >
                  <span className="text-xs">👤</span>
                  <span className="max-w-[80px] truncate">
                    {user.displayName || user.email?.split('@')[0] || 'Profile'}
                  </span>
                  <span className="text-[10px] text-gray-400 group-hover:text-gray-600">⚙️</span>
                </Link>
              ) : (
                <>
                  <Link
                    to="/profile"
                    onClick={() => triggerHaptic('selection')}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white hover:bg-gray-50 border border-gray-200 text-[11px] font-bold text-gray-700 shadow-xs hover:border-emerald-300 transition-all active:scale-95 tap-press"
                    title="Profile & Settings"
                    aria-label="Profile and Settings"
                  >
                    <span className="text-xs">👤</span>
                    <span>Settings</span>
                    <span className="text-[10px] text-gray-400">⚙️</span>
                  </Link>
                  <Link
                    to="/login"
                    onClick={() => triggerHaptic('light')}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-600 hover:bg-emerald-700 text-[11px] font-extrabold text-white shadow-xs transition-all active:scale-95 tap-press"
                  >
                    <span>🔑</span>
                    <span>Sign In</span>
                  </Link>
                </>
              )}
            </div>
          </div>

          {/* Time-of-day greeting badge */}
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-50 border border-emerald-200/80 text-[11px] font-bold text-emerald-800 mb-1.5 animate-fade-in-up">
            <span>{greeting.icon}</span>
            <span>{greeting.text}{user?.displayName ? `, ${user.displayName.split(' ')[0]}` : ''}!</span>
          </div>

          <h1 className="text-3xl font-black tracking-tight text-gray-900 leading-tight">
            Know What You're Eating
          </h1>
          <p className="mt-1.5 text-sm text-gray-600 leading-relaxed">
            Scan any barcode or food label to discover ingredients, exact weight percentages, and true processing level.
          </p>

          {/* Quick Search Shortcut Bar */}
          <Link
            to="/explore"
            onClick={() => triggerHaptic('selection')}
            className="mt-3.5 flex items-center justify-between px-3.5 py-2.5 rounded-2xl bg-white border border-gray-200/90 shadow-xs hover:border-emerald-300 hover:shadow-sm transition-all group tap-press"
          >
            <div className="flex items-center gap-2 text-gray-400 text-xs min-w-0">
              <span className="text-sm shrink-0">🔍</span>
              <span className="group-hover:text-gray-600 transition-colors truncate">Search 10k+ foods, brands, ingredients...</span>
            </div>
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200/60 shrink-0 ml-2">
              Explore
            </span>
          </Link>
        </div>

        {/* Primary Action Button */}
        <Link
          to="/scan"
          onClick={() => triggerHaptic('medium')}
          className="flex items-center justify-between w-full rounded-3xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 active:scale-[0.98] text-white p-5 shadow-soft transition-all duration-200 tap-press hover:shadow-lg"
        >
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="w-12 h-12 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center text-2xl shrink-0">
              📷
            </div>
            <div className="text-left min-w-0">
              <p className="font-extrabold text-lg leading-tight truncate">Scan a Product</p>
              <p className="text-xs text-white/80 font-medium truncate">Barcode or Label Photo OCR</p>
            </div>
          </div>
          <span className="text-xl shrink-0 ml-2">➔</span>
        </Link>

        {/* Gemini Vision Food Camera Card */}
        <Link
          to="/camera-snap"
          onClick={() => triggerHaptic('medium')}
          className="mt-3 flex items-center justify-between w-full rounded-3xl bg-gradient-to-r from-teal-600 via-emerald-600 to-cyan-700 hover:from-teal-700 hover:to-cyan-800 active:scale-[0.98] text-white p-5 shadow-soft transition-all duration-200 tap-press hover:shadow-lg"
        >
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="w-12 h-12 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center text-2xl shrink-0">
              📸
            </div>
            <div className="text-left min-w-0">
              <div className="flex items-center gap-1.5">
                <p className="font-extrabold text-lg leading-tight truncate">Snap Food Photo</p>
                <span className="text-[10px] uppercase font-bold bg-white/25 px-2 py-0.5 rounded-full shrink-0">Vision AI</span>
              </div>
              <p className="text-xs text-white/85 font-medium truncate">Camera recognition & calorie estimation</p>
            </div>
          </div>
          <span className="text-xl shrink-0 ml-2">➔</span>
        </Link>

        {/* Multi-Item Plate Recognition Card */}
        <Link
          to="/plate"
          onClick={() => triggerHaptic('medium')}
          className="mt-3 flex items-center justify-between w-full rounded-3xl bg-gradient-to-r from-emerald-600 via-teal-600 to-indigo-700 hover:from-emerald-700 hover:to-indigo-800 active:scale-[0.98] text-white p-5 shadow-soft transition-all duration-200 tap-press hover:shadow-lg"
        >
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="w-12 h-12 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center text-2xl shrink-0">
              🍽️
            </div>
            <div className="text-left min-w-0">
              <div className="flex items-center gap-1.5">
                <p className="font-extrabold text-lg leading-tight truncate">Analyze My Plate</p>
                <span className="text-[10px] uppercase font-bold bg-white/25 px-2 py-0.5 rounded-full shrink-0">Multi-Item</span>
              </div>
              <p className="text-xs text-white/85 font-medium truncate">Deconstruct multiple foods, adjust portions & macros</p>
            </div>
          </div>
          <span className="text-xl shrink-0 ml-2">➔</span>
        </Link>

        {/* Gemini AI Nutrition Action Card */}
        <Link
          to="/ai-nutrition"
          onClick={() => triggerHaptic('medium')}
          className="mt-3 flex items-center justify-between w-full rounded-3xl bg-gradient-to-r from-purple-700 via-indigo-700 to-emerald-700 hover:from-purple-800 hover:to-emerald-800 active:scale-[0.98] text-white p-5 shadow-soft transition-all duration-200 tap-press hover:shadow-lg"
        >
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="w-12 h-12 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center text-2xl shrink-0">
              ✨
            </div>
            <div className="text-left min-w-0">
              <div className="flex items-center gap-1.5">
                <p className="font-extrabold text-lg leading-tight truncate">AI Food Nutrition</p>
                <span className="text-[10px] uppercase font-bold bg-white/25 px-2 py-0.5 rounded-full shrink-0">Gemini</span>
              </div>
              <p className="text-xs text-white/85 font-medium truncate">Analyze any food, meal, or custom recipe</p>
            </div>
          </div>
          <span className="text-xl shrink-0 ml-2">➔</span>
        </Link>

        {/* Web Speech API Voice Meal Log Card */}
        <button
          onClick={() => {
            triggerHaptic('light')
            setIsVoiceModalOpen(true)
          }}
          className="mt-3 flex items-center justify-between w-full rounded-3xl bg-gradient-to-r from-rose-600 via-pink-600 to-purple-700 hover:from-rose-700 hover:to-purple-800 active:scale-[0.98] text-white p-5 shadow-soft transition-all duration-200 text-left tap-press hover:shadow-lg"
        >
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="w-12 h-12 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center text-2xl shrink-0">
              🎙️
            </div>
            <div className="text-left min-w-0">
              <div className="flex items-center gap-1.5">
                <p className="font-extrabold text-lg leading-tight truncate">Voice Log Meal</p>
                <span className="text-[10px] uppercase font-bold bg-white/25 px-2 py-0.5 rounded-full shrink-0">Web Speech</span>
              </div>
              <p className="text-xs text-white/85 font-medium truncate">Speak hands-free to add meals & calories</p>
            </div>
          </div>
          <span className="text-xl shrink-0 ml-2">➔</span>
        </button>

        {/* Body, BMI, Daily Calorie & Habit Coach Card */}
        <Link
          to="/planner"
          onClick={() => triggerHaptic('medium')}
          className="mt-3 flex items-center justify-between w-full rounded-3xl bg-gradient-to-r from-gray-900 via-emerald-950 to-teal-900 hover:brightness-110 active:scale-[0.98] text-white p-4 sm:p-5 shadow-soft transition-all duration-200 tap-press"
        >
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="w-12 h-12 rounded-2xl bg-white/15 backdrop-blur-md flex items-center justify-center text-2xl shrink-0">
              ⚖️
            </div>
            <div className="text-left min-w-0">
              <div className="flex items-center gap-1.5 flex-wrap">
                <p className="font-extrabold text-base sm:text-lg leading-tight truncate">
                  BMI, Calories &amp; Habits
                </p>
                {blueprint.bmi !== null && blueprint.bmiCategory && (
                  <span className="text-[10px] uppercase font-bold bg-emerald-400/20 text-emerald-200 border border-emerald-400/30 px-2 py-0.5 rounded-full shrink-0">
                    BMI {blueprint.bmi} · {blueprint.bmiCategory.label}
                  </span>
                )}
              </div>
              <p className="text-xs text-white/85 font-medium truncate mt-0.5">
                {blueprint.recommendedCalories
                  ? `${blueprint.recommendedCalories} kcal/day · ${getOptionLabel(HEALTH_GOAL_OPTIONS, prefs.healthGoal)}`
                  : 'Check ideal calories to eat for weight loss, gain & habits'}
              </p>
            </div>
          </div>
          <span className="text-xl shrink-0 ml-2">➔</span>
        </Link>

        {/* 1-Tap Quick Demo Presets */}
        <div className="mt-8">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-extrabold uppercase tracking-wider text-gray-700">
              ⚡ Instant Demo Foods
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
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-gray-100 text-gray-700 truncate max-w-[90px]">
                    {p.tag}
                  </span>
                </div>
                <p className="mt-2 text-xs font-black text-gray-900 truncate w-full">{p.name}</p>
                <p className="text-[11px] text-gray-500 font-medium truncate w-full">{p.category}</p>
                <div className="mt-1.5 pt-1.5 border-t border-gray-100 flex items-center justify-between text-[10px] w-full">
                  <span className="text-gray-400">Sugar wt%:</span>
                  <span className="font-bold text-pink-600">{p.sugarPct}</span>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Feature Cards Grid including Direct Profile & Health Settings Link */}
        <div className="mt-8 grid grid-cols-3 gap-2 sm:gap-2.5">
          <Link
            to="/explore"
            onClick={() => triggerHaptic('selection')}
            className="rounded-2xl bg-gradient-to-br from-purple-50 to-white border border-purple-100 p-2.5 sm:p-3.5 shadow-sm hover:border-purple-300 transition-all text-center flex flex-col items-center overflow-hidden min-w-0 tap-press hover:shadow-md"
          >
            <span className="text-2xl shrink-0">🔍</span>
            <p className="mt-1 font-bold text-xs text-gray-900 truncate w-full">Explore</p>
            <p className="text-[10px] text-gray-500 truncate w-full">10k+ items</p>
          </Link>

          <Link
            to="/compare"
            onClick={() => triggerHaptic('selection')}
            className="rounded-2xl bg-gradient-to-br from-blue-50 to-white border border-blue-100 p-2.5 sm:p-3.5 shadow-sm hover:border-blue-300 transition-all text-center flex flex-col items-center overflow-hidden min-w-0 tap-press hover:shadow-md"
          >
            <span className="text-2xl shrink-0">⚖️</span>
            <p className="mt-1 font-bold text-xs text-gray-900 truncate w-full">Compare</p>
            <p className="text-[10px] text-gray-500 truncate w-full">Duel items</p>
          </Link>

          <Link
            to="/profile"
            onClick={() => triggerHaptic('selection')}
            className="rounded-2xl bg-gradient-to-br from-emerald-50 to-white border border-emerald-100 p-2.5 sm:p-3.5 shadow-sm hover:border-emerald-300 transition-all text-center flex flex-col items-center overflow-hidden min-w-0 tap-press hover:shadow-md"
          >
            <span className="text-2xl shrink-0">⚙️</span>
            <p className="mt-1 font-bold text-xs text-gray-900 truncate w-full">Settings</p>
            <p className="text-[10px] text-gray-500 truncate w-full">Health & Profile</p>
          </Link>
        </div>

        {/* Scientific Fact of the Day - Food Science Tip */}
        <section
          aria-labelledby="food-science-tip-heading"
          className="mt-8 relative w-full rounded-2xl bg-amber-50/95 border border-amber-200/90 p-4 sm:p-5 text-xs text-amber-950 leading-relaxed shadow-xs overflow-hidden box-border"
        >
          <div className="flex items-center gap-2 font-black mb-1.5 text-amber-900">
            <span className="text-base shrink-0 select-none">🔬</span>
            <h2 id="food-science-tip-heading" className="uppercase tracking-wider text-[11px] font-extrabold text-amber-900 m-0 p-0">
              Food Science Tip
            </h2>
          </div>
          <p className="text-xs text-amber-900/95 leading-relaxed break-words">
            Ingredients are listed by weight, from highest to lowest. So an ingredient like sugar or oil appearing near the top means it's more abundant than those listed later — but position alone doesn't reveal the exact amount, and a top-3 spot can still be a modest share of the recipe.
          </p>
        </section>

        {/* Recent Scans Section */}
        <div className="mt-8">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-extrabold uppercase tracking-wider text-gray-700">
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
                    <span className="text-2xl shrink-0">📦</span>
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-bold text-gray-900 truncate">{s.product_name}</p>
                      <p className="text-[10px] text-gray-400 truncate">{s.brands || 'Product'}</p>
                    </div>
                  </div>
                  <span className="text-gray-400 text-xs font-bold shrink-0 ml-2">➔</span>
                </div>
              ))}
            </div>
          ) : (
            <div className="rounded-2xl border-2 border-dashed border-gray-200 bg-gray-50/60 p-6 text-center overflow-hidden">
              <span className="text-3xl">📭</span>
              <p className="text-xs font-bold text-gray-600 mt-2">No recent scans</p>
              <p className="text-[11px] text-gray-400 mt-0.5">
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
