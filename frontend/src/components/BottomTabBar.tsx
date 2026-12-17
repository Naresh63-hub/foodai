import { NavLink, useLocation } from 'react-router-dom'
import { Home, ScanLine, Sparkles, BarChart3, User, Settings } from 'lucide-react'
import { triggerHaptic } from '../utils/haptics'

// Streamlined 5-tab bottom navigation with crisp Lucide vector icons
const tabs = [
  { to: '/', label: 'Home', Icon: Home },
  { to: '/scan', label: 'Scan', Icon: ScanLine },
  { to: '/ai-nutrition', label: 'AI Food', Icon: Sparkles, isCenter: true },
  { to: '/tracker', label: 'Progress', Icon: BarChart3 },
  {
    to: '/profile',
    label: 'Profile',
    subLabel: '& Settings',
    Icon: User,
    showSettingsBadge: true,
    title: 'Profile & Settings',
  },
]

export default function BottomTabBar() {
  const location = useLocation()
  const isAuthRoute =
    location.pathname.startsWith('/login') ||
    location.pathname.startsWith('/register')

  if (isAuthRoute) return null

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 pb-[env(safe-area-inset-bottom)] pointer-events-none select-none">
      <div className="glass-elevated max-w-md mx-auto mb-3 rounded-3xl border border-white/70 dark:border-slate-700/80 backdrop-blur-xl bg-white/94 dark:bg-slate-900/95 px-1.5 py-0.5 shadow-soft pointer-events-auto">
        <div className="flex items-center justify-around px-1 py-1">
          {tabs.map((tab) => {
            const Icon = tab.Icon
            if (tab.isCenter) {
              return (
                <NavLink
                  key={tab.to}
                  to={tab.to}
                  onClick={() => triggerHaptic('medium')}
                  className={({ isActive }) =>
                    [
                      'flex flex-1 flex-col items-center justify-center -mt-4 transition-all duration-200 group active:scale-90 tap-press',
                      isActive ? 'scale-105' : 'hover:scale-102',
                    ].join(' ')
                  }
                >
                  <div className="w-12 h-12 rounded-full bg-gradient-to-tr from-purple-600 via-indigo-600 to-emerald-500 shadow-md shadow-purple-500/25 flex items-center justify-center text-white border-2 border-white dark:border-slate-900 group-active:scale-95 transition-transform">
                    <Icon className="w-5 h-5" strokeWidth={2.3} />
                  </div>
                  <span className="text-[11px] font-extrabold text-purple-900 dark:text-purple-300 mt-0.5 tracking-tight">
                    {tab.label}
                  </span>
                </NavLink>
              )
            }

            return (
              <NavLink
                key={tab.to}
                to={tab.to}
                end={tab.to === '/'}
                title={tab.title || tab.label}
                onClick={() => triggerHaptic('selection')}
                className={({ isActive }) =>
                  [
                    'flex flex-1 flex-col items-center justify-center gap-0.5 rounded-2xl px-1.5 py-1.5 transition-all duration-200 tap-press',
                    isActive
                      ? 'bg-emerald-100/90 dark:bg-emerald-900/50 text-emerald-800 dark:text-emerald-300 font-extrabold shadow-xs border border-emerald-300/40 dark:border-emerald-700/60 scale-[1.02]'
                      : 'text-gray-500 dark:text-slate-400 hover:text-gray-800 dark:hover:text-slate-200 hover:bg-gray-100/60 dark:hover:bg-slate-800/60 font-medium active:scale-95',
                  ].join(' ')
                }
              >
                <div className="relative inline-flex items-center justify-center transition-transform duration-200">
                  <Icon className="w-5 h-5" strokeWidth={2.1} />
                  {tab.showSettingsBadge && (
                    <Settings
                      className="w-2.5 h-2.5 absolute -bottom-0.5 -right-1.5 text-emerald-700 dark:text-emerald-400 bg-white dark:bg-slate-900 rounded-full"
                      strokeWidth={2.5}
                    />
                  )}
                </div>
                <span className="text-[11px] leading-tight font-semibold mt-0.5 text-center flex flex-col items-center">
                  <span>{tab.label}</span>
                  {tab.subLabel && (
                    <span className="text-[9px] font-bold text-gray-500 dark:text-slate-400 leading-none -mt-0.5">
                      {tab.subLabel}
                    </span>
                  )}
                </span>
              </NavLink>
            )
          })}
        </div>
      </div>
    </nav>
  )
}
