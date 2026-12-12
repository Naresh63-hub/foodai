import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import SafeAreaView from '../components/SafeAreaView'
import { toast } from 'sonner'
import { DailyFoodLogItem } from '../types/food'
import { getDailyLogs, deleteDailyMealLog } from '../api/food'
import WeeklyCalorieProgress from '../components/WeeklyCalorieProgress'
import VoiceMealLoggerModal from '../components/VoiceMealLoggerModal'
import { flushOfflineMealLogs, countPendingOfflineLogs } from '../services/offlineSyncService'

const WHO_LIMITS = {
  sugars_g: 25.0, // WHO recommended max free sugar for adults
  salt_g: 5.0,    // WHO max salt intake (2000mg sodium)
  fat_g: 20.0,    // Max saturated fat threshold
}

export default function DailyTracker() {
  const [activeTab, setActiveTab] = useState<'weekly' | 'daily'>('weekly')
  const todayKey = `foodai_daily_log_${new Date().toISOString().split('T')[0]}`
  const [logs, setLogs] = useState<DailyFoodLogItem[]>([])
  const [isVoiceModalOpen, setIsVoiceModalOpen] = useState(false)
  const [pendingSync, setPendingSync] = useState(0)
  const [isSyncing, setIsSyncing] = useState(false)

  const checkSyncStatus = () => {
    setPendingSync(countPendingOfflineLogs())
  }

  const handleManualSync = async () => {
    setIsSyncing(true)
    const res = await flushOfflineMealLogs()
    setIsSyncing(false)
    checkSyncStatus()
    if (res.synced > 0) {
      toast.success(`Synced ${res.synced} offline meal${res.synced > 1 ? 's' : ''} to cloud! ☁️`)
    } else if (res.failed > 0) {
      toast.info('Cloud backend is connecting; meals remain safe on device.')
    } else {
      toast.info('All daily meal logs are already synced!')
    }
  }

  useEffect(() => {
    checkSyncStatus()
    const onOnline = () => {
      flushOfflineMealLogs().then(() => checkSyncStatus())
    }
    window.addEventListener('online', onOnline)
    return () => window.removeEventListener('online', onOnline)
  }, [])

  useEffect(() => {
    // 1. Initial local load
    let localItems: DailyFoodLogItem[] = []
    try {
      const saved = localStorage.getItem(todayKey)
      if (saved) {
        localItems = JSON.parse(saved)
        setLogs(localItems)
      }
    } catch {
      setLogs([])
    }

    // 2. Fetch from Django Backend & merge
    const todayDate = todayKey.replace('foodai_daily_log_', '')
    getDailyLogs(todayDate)
      .then((serverLogs) => {
        if (Array.isArray(serverLogs) && serverLogs.length > 0) {
          const merged = [...localItems]
          for (const s of serverLogs) {
            if (!merged.some((m) => m.product_name === s.product_name && Math.abs((m.portion_g || 0) - (s.portion_g || 0)) < 1)) {
              merged.push(s)
            }
          }
          setLogs(merged)
          localStorage.setItem(todayKey, JSON.stringify(merged))
        }
      })
      .catch((err) => {
        console.debug('Daily logs fetch notice:', err)
      })
  }, [todayKey])

  const saveLogs = (newLogs: DailyFoodLogItem[]) => {
    setLogs(newLogs)
    localStorage.setItem(todayKey, JSON.stringify(newLogs))
  }

  const handleDelete = (id: string) => {
    const updated = logs.filter((item) => item.id !== id)
    saveLogs(updated)
    if (/^\d+$/.test(id)) {
      deleteDailyMealLog(id).catch(() => {})
    }
    toast.success('Food log removed')
  }

  const handleClearAll = () => {
    const previous = [...logs]
    saveLogs([])
    toast.info('Daily tracker cleared', {
      action: {
        label: 'Undo',
        onClick: () => saveLogs(previous),
      },
    })
  }

  // Calculate Daily Totals
  const totalSugar = logs.reduce((acc, cur) => acc + (cur.sugars_g || 0), 0)
  const totalSalt = logs.reduce((acc, cur) => acc + (cur.salt_g || 0), 0)
  const totalFat = logs.reduce((acc, cur) => acc + (cur.fat_g || 0), 0)
  const totalAdditives = logs.reduce((acc, cur) => acc + (cur.additives_count || 0), 0)

  const sugarPct = Math.min(Math.round((totalSugar / WHO_LIMITS.sugars_g) * 100), 200)
  const saltPct = Math.min(Math.round((totalSalt / WHO_LIMITS.salt_g) * 100), 200)
  const fatPct = Math.min(Math.round((totalFat / WHO_LIMITS.fat_g) * 100), 200)

  return (
    <SafeAreaView>
      <div className="px-4 sm:px-5 py-6 pb-36 max-w-md mx-auto w-full box-border">
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <div>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-800 text-[11px] font-bold border border-emerald-200 mb-1">
              <span>📊</span>
              <span>Nutrition & Caloric Progress</span>
            </div>
            <h1 className="text-2xl font-black text-gray-900 tracking-tight">Progress & Intake</h1>
            <p className="text-xs text-gray-500">7-Day Firestore Calorie trends & daily WHO limits</p>
          </div>
          {activeTab === 'daily' && logs.length > 0 && (
            <button
              onClick={handleClearAll}
              className="text-[11px] font-bold text-gray-400 hover:text-rose-600 transition-colors"
            >
              Reset
            </button>
          )}
        </div>

        {/* Sync Status Badge */}
        <div className="flex items-center justify-between mb-3 px-1 text-xs">
          {pendingSync > 0 ? (
            <button
              type="button"
              onClick={handleManualSync}
              disabled={isSyncing}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-amber-50 text-amber-900 border border-amber-200 text-[11px] font-bold hover:bg-amber-100 transition shadow-xs"
            >
              <span>⚡</span>
              <span>{pendingSync} meal{pendingSync > 1 ? 's' : ''} saved locally</span>
              <span className="text-amber-700 underline font-semibold ml-1">
                {isSyncing ? 'Syncing...' : 'Tap to Sync ☁️'}
              </span>
            </button>
          ) : (
            <div className="inline-flex items-center gap-1.5 text-gray-400 text-[11px] font-medium">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500"></span>
              <span>☁️ Cloud & Local Diary Synced</span>
            </div>
          )}
        </div>

        {/* Voice Command Quick Action Banner */}
        <div className="mb-3 p-3.5 rounded-2xl bg-gradient-to-r from-purple-900 via-indigo-900 to-emerald-950 text-white flex items-center justify-between shadow-soft">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="w-10 h-10 rounded-xl bg-white/20 backdrop-blur-md flex items-center justify-center text-xl shrink-0">
              🎙️
            </span>
            <div className="min-w-0">
              <p className="text-xs font-black truncate">Hands-Free Voice Command</p>
              <p className="text-[10px] text-white/80 truncate">“Log 2 eggs & coffee for breakfast”</p>
            </div>
          </div>
          <button
            onClick={() => setIsVoiceModalOpen(true)}
            className="shrink-0 bg-white hover:bg-emerald-50 text-emerald-900 font-extrabold text-xs px-3 py-1.5 rounded-xl shadow-xs transition-all active:scale-95 ml-2"
          >
            Speak Meal 🎙️
          </button>
        </div>

        {/* Body & Calorie Coach Shortcut */}
        <Link
          to="/planner"
          className="mb-4 p-3 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-between text-xs hover:bg-emerald-100/70 transition-all"
        >
          <div className="flex items-center gap-2 min-w-0">
            <span className="text-lg">⚖️</span>
            <div className="min-w-0">
              <p className="font-extrabold text-emerald-950 truncate">BMI, Calorie Budget &amp; Daily Habits</p>
              <p className="text-[10px] text-emerald-800 truncate">Check daily calories for weight loss/gain &amp; track water/habits</p>
            </div>
          </div>
          <span className="font-black text-emerald-800 shrink-0 ml-2">Open →</span>
        </Link>

        {/* View Switcher: Weekly Recharts Progress vs Today's Ledger */}
        <div className="grid grid-cols-2 gap-1.5 p-1 rounded-2xl bg-gray-100 mb-5 text-xs font-black">
          <button
            onClick={() => setActiveTab('weekly')}
            className={`py-2.5 rounded-xl transition-all flex items-center justify-center gap-1.5 ${
              activeTab === 'weekly'
                ? 'bg-white text-emerald-800 shadow-sm'
                : 'text-gray-500 hover:text-gray-800'
            }`}
          >
            <span>📈</span>
            <span>Weekly Progress</span>
          </button>
          <button
            onClick={() => setActiveTab('daily')}
            className={`py-2.5 rounded-xl transition-all flex items-center justify-center gap-1.5 ${
              activeTab === 'daily'
                ? 'bg-white text-emerald-800 shadow-sm'
                : 'text-gray-500 hover:text-gray-800'
            }`}
          >
            <span>📋</span>
            <span>Today's Intake ({logs.length})</span>
          </button>
        </div>

        {/* RENDER ACTIVE TAB */}
        {activeTab === 'weekly' ? (
          <WeeklyCalorieProgress />
        ) : (
          <>
            {/* WHO SAFE BUDGET RINGS / METRICS */}
            <div className="rounded-3xl bg-gradient-to-br from-gray-900 via-teal-950 to-gray-900 text-white p-5 shadow-soft mb-6">
          <div className="flex items-center justify-between mb-4">
            <span className="text-xs font-extrabold uppercase tracking-wider text-emerald-400">
              WHO Daily Safe Budget
            </span>
            <span className="text-[11px] text-emerald-200/80 font-semibold">24h Cumulative</span>
          </div>

          <div className="space-y-3.5">
            {/* Sugar Progress */}
            <div>
              <div className="flex justify-between text-xs font-bold mb-1">
                <span className="flex items-center gap-1">
                  <span>🍬</span> Added Sugar ({totalSugar.toFixed(1)}g / {WHO_LIMITS.sugars_g}g)
                </span>
                <span className={sugarPct > 100 ? 'text-rose-400' : 'text-emerald-300'}>
                  {sugarPct}% {sugarPct > 100 ? '⚠️ EXCEEDED' : 'used'}
                </span>
              </div>
              <div className="w-full bg-white/10 rounded-full h-2.5 overflow-hidden">
                <div
                  className={[
                    'h-full rounded-full transition-all duration-500',
                    sugarPct > 100 ? 'bg-gradient-to-r from-rose-500 to-red-600' : 'bg-gradient-to-r from-emerald-400 to-teal-400'
                  ].join(' ')}
                  style={{ width: `${Math.min(sugarPct, 100)}%` }}
                />
              </div>
            </div>

            {/* Salt / Sodium Progress */}
            <div>
              <div className="flex justify-between text-xs font-bold mb-1">
                <span className="flex items-center gap-1">
                  <span>🧂</span> Salt ({totalSalt.toFixed(2)}g / {WHO_LIMITS.salt_g}g)
                </span>
                <span className={saltPct > 100 ? 'text-rose-400' : 'text-sky-300'}>
                  {saltPct}% {saltPct > 100 ? '⚠️ EXCEEDED' : 'used'}
                </span>
              </div>
              <div className="w-full bg-white/10 rounded-full h-2.5 overflow-hidden">
                <div
                  className={[
                    'h-full rounded-full transition-all duration-500',
                    saltPct > 100 ? 'bg-gradient-to-r from-rose-500 to-red-600' : 'bg-gradient-to-r from-sky-400 to-blue-500'
                  ].join(' ')}
                  style={{ width: `${Math.min(saltPct, 100)}%` }}
                />
              </div>
            </div>

            {/* Saturated Fat Progress */}
            <div>
              <div className="flex justify-between text-xs font-bold mb-1">
                <span className="flex items-center gap-1">
                  <span>🧈</span> Sat. Fat ({totalFat.toFixed(1)}g / {WHO_LIMITS.fat_g}g)
                </span>
                <span className={fatPct > 100 ? 'text-rose-400' : 'text-amber-300'}>
                  {fatPct}% {fatPct > 100 ? '⚠️ EXCEEDED' : 'used'}
                </span>
              </div>
              <div className="w-full bg-white/10 rounded-full h-2.5 overflow-hidden">
                <div
                  className={[
                    'h-full rounded-full transition-all duration-500',
                    fatPct > 100 ? 'bg-gradient-to-r from-rose-500 to-red-600' : 'bg-gradient-to-r from-amber-400 to-orange-400'
                  ].join(' ')}
                  style={{ width: `${Math.min(fatPct, 100)}%` }}
                />
              </div>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-white/10 flex items-center justify-between text-xs">
            <span className="text-emerald-200/90 font-medium">Additives Ingested Today:</span>
            <span className="font-black text-white bg-white/15 px-2.5 py-0.5 rounded-full">
              {totalAdditives} detected
            </span>
          </div>
        </div>

        {/* LOGGED FOODS LIST */}
        <div className="mb-6">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-extrabold uppercase tracking-wider text-gray-900">
              Logged Foods Today ({logs.length})
            </h2>
            <Link to="/scan" className="text-xs font-bold text-emerald-700 hover:underline">
              + Scan & Log More
            </Link>
          </div>

          {logs.length > 0 ? (
            <div className="space-y-2.5">
              {logs.map((item) => (
                <div
                  key={item.id}
                  className="rounded-2xl bg-white shadow-card p-3.5 border border-gray-100 flex items-center justify-between hover:border-gray-200 transition-all"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="text-2xl">📦</span>
                    <div className="min-w-0">
                      <p className="text-xs font-black text-gray-900 truncate">
                        {item.product_name}
                      </p>
                      <div className="flex items-center gap-2 mt-0.5 text-[11px] text-gray-500">
                        <span>{item.portion_g}g serving</span>
                        <span>·</span>
                        <span className="font-bold text-pink-600">{item.sugars_g}g sugar</span>
                        <span>·</span>
                        <span className="font-bold text-sky-600">{item.salt_g}g salt</span>
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={() => handleDelete(item.id)}
                    className="w-8 h-8 rounded-xl bg-gray-50 hover:bg-rose-50 text-gray-400 hover:text-rose-600 flex items-center justify-center text-sm font-bold transition-colors shrink-0 ml-2"
                  >
                    ✕
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <div className="rounded-3xl border-2 border-dashed border-gray-200 bg-gray-50/70 p-8 text-center">
              <span className="text-4xl">🥗</span>
              <p className="text-sm font-black text-gray-800 mt-2">No Foods Logged Yet</p>
              <p className="text-xs text-gray-500 mt-1 max-w-xs mx-auto">
                Scan a food product or browse demo foods and tap <strong>"+ Log to Daily Tracker"</strong> to monitor your daily sugar, salt and additive load.
              </p>
              <Link
                to="/scan"
                className="mt-4 inline-block rounded-2xl bg-emerald-600 text-white font-bold px-4 py-2 text-xs shadow-soft hover:bg-emerald-700 transition-all"
              >
                Scan a Product Now
              </Link>
            </div>
          )}
        </div>

        <div className="rounded-2xl bg-emerald-50/80 border border-emerald-200 p-4 text-xs text-emerald-950 flex items-start gap-2.5">
          <span className="text-base pt-0.5">💡</span>
          <div>
            <p className="font-bold text-emerald-900 mb-0.5">WHO Guideline Benchmark:</p>
            <p className="text-[11px] text-emerald-800 leading-relaxed">
              Keeping free sugars below 5% of total daily energy (~25g for an average adult) is associated with a lower risk of dental cavities and makes it easier to stay within recommended sugar limits.
            </p>
          </div>
        </div>
          </>
        )}
      </div>

      {/* Voice Meal Logger Modal */}
      <VoiceMealLoggerModal
        isOpen={isVoiceModalOpen}
        onClose={() => setIsVoiceModalOpen(false)}
        onMealLogged={(newMeal) => {
          setLogs((prev) => [newMeal, ...prev])
        }}
      />
    </SafeAreaView>
  )
}