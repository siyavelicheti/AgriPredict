import React from 'react'
import { NavLink } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import {
  X,
  LayoutDashboard,
  TrendingUp,
  Sparkles,
  Calculator,
  Store,
  CloudSun,
  ShieldAlert,
  Cpu,
  FileText,
  Settings
} from 'lucide-react'
import AgriLogo from '../../assets/branding/AgriLogo'
import { cn } from '../../utils'

export default function MobileNavigation({ isOpen, onClose }) {
  const { t } = useTranslation()

  if (!isOpen) return null

  const navLinks = [
    { to: '/dashboard', label: t('nav.dashboard'), icon: LayoutDashboard },
    { to: '/forecast', label: t('nav.forecast'), icon: TrendingUp },
    { to: '/recommendations', label: t('nav.recommendations'), icon: Sparkles },
    { to: '/profit', label: t('nav.profit'), icon: Calculator },
    { to: '/markets', label: t('nav.markets'), icon: Store },
    { to: '/weather', label: t('nav.weather'), icon: CloudSun },
    { to: '/risk', label: t('nav.risk'), icon: ShieldAlert },
    { to: '/model-performance', label: t('nav.model_performance'), icon: Cpu },
    { to: '/reports', label: t('nav.reports'), icon: FileText },
    { to: '/settings', label: t('nav.settings'), icon: Settings },
  ]

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Mobile Navigation"
      className="fixed inset-0 z-50 flex md:hidden bg-black/40 backdrop-blur-xs animate-in fade-in duration-150"
      onClick={onClose}
    >
      <div
        className="w-72 max-w-[80vw] h-full bg-white dark:bg-neutral-950 border-r border-border p-5 flex flex-col justify-between animate-in slide-in-from-left duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="space-y-6">
          <div className="flex items-center justify-between pb-3 border-b border-border/80">
            <AgriLogo />
            <button
              onClick={onClose}
              className="p-1 rounded text-neutral-400 hover:text-foreground"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <nav className="space-y-1">
            {navLinks.map((item) => {
              const Icon = item.icon
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  onClick={onClose}
                  className={({ isActive }) =>
                    cn(
                      'flex items-center gap-3 px-3 py-2 rounded-md text-xs font-medium transition-colors',
                      isActive
                        ? 'bg-neutral-100 text-black font-semibold dark:bg-neutral-900 dark:text-white'
                        : 'text-neutral-600 hover:text-foreground hover:bg-neutral-50 dark:text-neutral-400'
                    )
                  }
                >
                  <Icon className="w-4 h-4 text-neutral-500" />
                  <span>{item.label}</span>
                </NavLink>
              )
            })}
          </nav>
        </div>

        <div className="pt-4 border-t border-border text-[11px] text-muted-foreground">
          AgriPredict AI &bull; Synthetic Demo Engine
        </div>
      </div>
    </div>
  )
}
