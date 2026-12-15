import React, { useEffect, useState } from 'react'
import Sidebar from './Sidebar'
import Header from './Header'
import MobileNavigation from './MobileNavigation'
import CommandPalette from './CommandPalette'

/**
 * AppShell
 * High-end white-first dashboard frame with collapsible sidebar,
 * top header with breadcrumbs, and Cmd+K command palette.
 */
export default function AppShell({ children }) {
  const [collapsed, setCollapsed] = useState(() => {
    return localStorage.getItem('agri_sidebar_collapsed') === 'true'
  })
  const [commandOpen, setCommandOpen] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  const handleSetCollapsed = (val) => {
    setCollapsed(val)
    localStorage.setItem('agri_sidebar_collapsed', val.toString())
  }

  // Global Cmd+K keyboard shortcut
  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setCommandOpen((prev) => !prev)
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [])

  return (
    <div className="min-h-screen flex bg-neutral-50 text-foreground transition-colors dark:bg-neutral-950">
      {/* Global Command Palette */}
      <CommandPalette isOpen={commandOpen} onClose={() => setCommandOpen(false)} />

      {/* Mobile Drawer */}
      <MobileNavigation isOpen={mobileMenuOpen} onClose={() => setMobileMenuOpen(false)} />

      {/* Desktop Collapsible Sidebar */}
      <Sidebar collapsed={collapsed} setCollapsed={handleSetCollapsed} />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        <Header onOpenMobileMenu={() => setMobileMenuOpen(true)} />

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  )
}
