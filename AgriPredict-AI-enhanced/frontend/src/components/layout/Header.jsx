import React from 'react'
import { useLocation, Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import {
  Menu,
  ChevronRight
} from 'lucide-react'

export default function Header({ onOpenMobileMenu }) {
  const { t } = useTranslation()
  const location = useLocation()

  // Derive human-readable breadcrumb label from route
  const getBreadcrumb = (pathname) => {
    switch (pathname) {
      case '/dashboard':
        return { section: 'Workspace', title: t('nav.dashboard') }
      case '/forecast':
        return { section: 'Workspace', title: t('nav.forecast') }
      case '/recommendations':
        return { section: 'Workspace', title: t('nav.recommendations') }
      case '/profit':
      case '/scenarios':
        return { section: 'Planning', title: t('nav.profit') }
      case '/markets':
        return { section: 'Intelligence', title: t('nav.markets') }
      case '/weather':
        return { section: 'Intelligence', title: t('nav.weather') }
      case '/risk':
        return { section: 'Intelligence', title: t('nav.risk') }
      case '/model-performance':
        return { section: 'System', title: t('nav.model_performance') }
      case '/reports':
        return { section: 'Planning', title: t('nav.reports') }
      case '/settings':
        return { section: 'System', title: t('nav.settings') }
      default:
        return { section: 'Workspace', title: 'Analytics' }
    }
  }

  const breadcrumb = getBreadcrumb(location.pathname)

  return (
    <header className="sticky top-0 z-20 h-14 w-full bg-white/90 backdrop-blur-md border-b border-border px-4 sm:px-6 flex items-center justify-between gap-4 dark:bg-neutral-950/90 transition-colors">
      {/* Left: Mobile Toggle & Breadcrumbs */}
      <div className="flex items-center gap-3">
        <button
          onClick={onOpenMobileMenu}
          className="md:hidden p-1.5 rounded-md text-neutral-500 hover:text-foreground hover:bg-neutral-100 dark:hover:bg-neutral-900"
          aria-label="Open mobile menu"
        >
          <Menu className="w-5 h-5" />
        </button>

        <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs">
          <Link to="/dashboard" className="text-muted-foreground hover:text-foreground transition-colors">
            {breadcrumb.section}
          </Link>
          <ChevronRight className="w-3.5 h-3.5 text-muted-foreground/60" />
          <span className="font-semibold text-foreground">{breadcrumb.title}</span>
        </nav>
      </div>
    </header>
  )
}
