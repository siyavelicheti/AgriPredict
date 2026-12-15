import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Search,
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
  ArrowRight,
  X
} from 'lucide-react'

export default function CommandPalette({ isOpen, onClose }) {
  const [query, setQuery] = useState('')
  const [selectedIndex, setSelectedIndex] = useState(0)
  const navigate = useNavigate()

  const commands = [
    {
      group: 'Workspace',
      items: [
        { id: 'dashboard', name: 'Dashboard Overview', desc: 'Summary metrics & trends', icon: LayoutDashboard, path: '/dashboard' },
        { id: 'forecast', name: 'Price Forecasting', desc: '30/60/90-day ML horizon projections', icon: TrendingUp, path: '/forecast' },
        { id: 'recommendations', name: 'Crop Recommendations', desc: '5-factor suitability ranking', icon: Sparkles, path: '/recommendations' },
        { id: 'profit', name: 'Profit & Scenarios', desc: 'Cost, revenue & what-if analysis', icon: Calculator, path: '/profit' },
      ],
    },
    {
      group: 'Intelligence',
      items: [
        { id: 'markets', name: 'Market Intelligence', desc: 'Inter-mandi price matrix', icon: Store, path: '/markets' },
        { id: 'weather', name: 'Weather & Soil', desc: 'Meteorology and soil characteristics', icon: CloudSun, path: '/weather' },
        { id: 'risk', name: 'Risk & Volatility', desc: 'Coefficient of variation modeling', icon: ShieldAlert, path: '/risk' },
      ],
    },
    {
      group: 'System & Reports',
      items: [
        { id: 'performance', name: 'Model Performance', desc: 'Test holdout MAE, RMSE & R²', icon: Cpu, path: '/model-performance' },
        { id: 'reports', name: 'Audit Reports', desc: 'Stored predictions & CSV exports', icon: FileText, path: '/reports' },
        { id: 'settings', name: 'Settings & Units', desc: 'Theme, language & preferences', icon: Settings, path: '/settings' },
      ],
    },
  ]

  const allItems = commands.flatMap((group) => group.items)
  const filteredItems = query.trim() === ''
    ? allItems
    : allItems.filter(
        (item) =>
          item.name.toLowerCase().includes(query.toLowerCase()) ||
          item.desc.toLowerCase().includes(query.toLowerCase())
      )

  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        if (isOpen) {
          onClose()
        } else {
          // Trigger open handled by parent
        }
      }
      if (isOpen) {
        if (e.key === 'Escape') {
          e.preventDefault()
          onClose()
        } else if (e.key === 'ArrowDown') {
          e.preventDefault()
          setSelectedIndex((prev) => (prev + 1) % (filteredItems.length || 1))
        } else if (e.key === 'ArrowUp') {
          e.preventDefault()
          setSelectedIndex((prev) => (prev - 1 + filteredItems.length) % (filteredItems.length || 1))
        } else if (e.key === 'Enter') {
          e.preventDefault()
          if (filteredItems[selectedIndex]) {
            navigate(filteredItems[selectedIndex].path)
            onClose()
          }
        }
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isOpen, selectedIndex, filteredItems, navigate, onClose])

  if (!isOpen) return null

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Command Palette"
      className="fixed inset-0 z-50 flex items-start justify-center pt-16 sm:pt-24 px-4 bg-black/40 backdrop-blur-xs animate-in fade-in duration-150"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg rounded-xl border border-border bg-white text-foreground shadow-modal overflow-hidden dark:bg-neutral-950 animate-in zoom-in-95 duration-150"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Search Input Bar */}
        <div className="flex items-center px-3.5 border-b border-border/80 gap-3">
          <Search className="w-4 h-4 text-neutral-400 shrink-0" />
          <input
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value)
              setSelectedIndex(0)
            }}
            placeholder="Type a command or jump to page..."
            autoFocus
            className="w-full h-12 bg-transparent text-sm placeholder:text-neutral-400 focus:outline-none"
          />
          <button
            onClick={onClose}
            className="p-1 rounded text-neutral-400 hover:text-neutral-600 dark:hover:text-neutral-200"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Results List */}
        <div className="max-h-72 overflow-y-auto p-2 space-y-1">
          {filteredItems.length === 0 ? (
            <div className="py-8 text-center text-xs text-neutral-500">
              No matching pages or tools found.
            </div>
          ) : (
            filteredItems.map((item, index) => {
              const Icon = item.icon
              const isSelected = index === selectedIndex
              return (
                <div
                  key={item.id}
                  onClick={() => {
                    navigate(item.path)
                    onClose()
                  }}
                  onMouseEnter={() => setSelectedIndex(index)}
                  className={`flex items-center justify-between px-3 py-2.5 rounded-lg text-xs cursor-pointer transition-colors ${
                    isSelected
                      ? 'bg-neutral-100 text-foreground dark:bg-neutral-900 font-medium'
                      : 'text-neutral-600 dark:text-neutral-400 hover:bg-neutral-50 dark:hover:bg-neutral-900/60'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Icon className="w-4 h-4 text-neutral-500 shrink-0" />
                    <div>
                      <div className="text-foreground font-medium text-xs">{item.name}</div>
                      <div className="text-[11px] text-muted-foreground">{item.desc}</div>
                    </div>
                  </div>
                  {isSelected && <ArrowRight className="w-3.5 h-3.5 text-neutral-400" />}
                </div>
              )
            })
          )}
        </div>

        {/* Footer shortcuts */}
        <div className="px-4 py-2 bg-neutral-50 border-t border-border flex items-center justify-between text-[11px] text-muted-foreground dark:bg-neutral-900">
          <span>Navigate with &uarr; &darr;</span>
          <span>Press Enter to select &bull; Esc to close</span>
        </div>
      </div>
    </div>
  )
}
