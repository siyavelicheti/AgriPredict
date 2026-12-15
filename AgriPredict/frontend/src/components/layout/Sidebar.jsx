import React from 'react'
import { NavLink } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import {
  LayoutDashboard,
  TrendingUp,
  Sparkles,
  Calculator,
  Store,
  CloudSun,
  ShieldAlert,
  Cpu,
  FileText,
  Settings,
  ChevronLeft,
  ChevronRight
} from 'lucide-react'
import AgriLogo from '../../assets/branding/AgriLogo'
import { cn } from '../../utils'

export default function Sidebar({ collapsed, setCollapsed }) {
  const { t } = useTranslation()

  const navGroups = [
    {
      group: 'WORKSPACE',
      items: [
        { to: '/dashboard', label: t('nav.dashboard'), icon: LayoutDashboard },
        { to: '/forecast', label: t('nav.forecast'), icon: TrendingUp },
        { to: '/recommendations', label: t('nav.recommendations'), icon: Sparkles },
      ],
    },
    {
      group: 'INTELLIGENCE',
      items: [
        { to: '/markets', label: t('nav.markets'), icon: Store },
        { to: '/weather', label: t('nav.weather'), icon: CloudSun },
        { to: '/risk', label: t('nav.risk'), icon: ShieldAlert },
      ],
    },
    {
      group: 'PLANNING',
      items: [
        { to: '/profit', label: t('nav.profit'), icon: Calculator },
        { to: '/reports', label: t('nav.reports'), icon: FileText },
      ],
    },
    {
      group: 'SYSTEM',
      items: [
        { to: '/model-performance', label: t('nav.model_performance'), icon: Cpu },
        { to: '/settings', label: t('nav.settings'), icon: Settings },
      ],
    },
  ]

  return (
    <aside
      className={cn(
        'hidden md:flex flex-col bg-white border-r border-border transition-all duration-200 select-none z-30 shrink-0 dark:bg-neutral-950',
        collapsed ? 'w-[72px]' : 'w-[248px]'
      )}
    >
      {/* Top Brand Logo */}
      <div className="h-14 px-4 flex items-center justify-between border-b border-border/80">
        <NavLink to="/" className="flex items-center gap-2">
          <AgriLogo markOnly={collapsed} />
        </NavLink>
      </div>

      {/* Navigation Links by Group */}
      <div className="flex-1 overflow-y-auto py-4 px-3 space-y-6">
        {navGroups.map((group) => (
          <div key={group.group} className="space-y-1">
            {!collapsed && (
              <div className="px-3 text-[10px] font-bold tracking-wider text-muted-foreground uppercase mb-1.5">
                {group.group}
              </div>
            )}
            {group.items.map((item) => {
              const Icon = item.icon
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  title={collapsed ? item.label : undefined}
                  className={({ isActive }) =>
                    cn(
                      'flex items-center gap-3 px-3 py-2 rounded-md text-xs font-medium transition-colors relative group',
                      isActive
                        ? 'bg-neutral-100 text-black font-semibold dark:bg-neutral-900 dark:text-white'
                        : 'text-neutral-600 hover:text-foreground hover:bg-neutral-50 dark:text-neutral-400 dark:hover:bg-neutral-900/50'
                    )
                  }
                >
                  <Icon className="w-4 h-4 shrink-0 text-neutral-500 group-hover:text-foreground transition-colors" />
                  {!collapsed && <span className="truncate">{item.label}</span>}
                </NavLink>
              )
            })}
          </div>
        ))}
      </div>

      {/* Sidebar Collapse Toggle at Bottom */}
      <div className="p-3 border-t border-border flex items-center justify-between">
        {!collapsed && (
          <div className="text-[11px] text-muted-foreground font-mono truncate px-1">
            v1.0.0 &bull; CPU ML
          </div>
        )}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="p-1.5 rounded-md text-neutral-400 hover:text-foreground hover:bg-neutral-100 dark:hover:bg-neutral-900 transition-colors ml-auto"
          title={collapsed ? 'Expand Sidebar' : 'Collapse Sidebar'}
        >
          {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
        </button>
      </div>
    </aside>
  )
}
