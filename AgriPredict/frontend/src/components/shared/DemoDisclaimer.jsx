import React from 'react'
import { AlertCircle } from 'lucide-react'
import { cn } from '../../utils'

/**
 * Standardized Demo Mode / Synthetic Data Disclaimer Badge
 * Minimalist, high-clarity disclaimer required across the application
 */
export default function DemoDisclaimer({ className, compact = false }) {
  if (compact) {
    return (
      <span
        className={cn(
          'inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[11px] font-medium bg-neutral-100 text-neutral-600 border border-neutral-200 select-none dark:bg-neutral-800 dark:text-neutral-300 dark:border-neutral-700',
          className
        )}
        title="Demonstration prototype using deterministic synthetic data"
      >
        <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
        <span>Synthetic Data / Demo Mode</span>
      </span>
    )
  }

  return (
    <div
      className={cn(
        'inline-flex items-center gap-2 px-3 py-1 rounded-md text-xs font-medium bg-neutral-50 text-neutral-600 border border-border select-none dark:bg-neutral-900 dark:text-neutral-400',
        className
      )}
    >
      <AlertCircle className="w-3.5 h-3.5 text-neutral-400 shrink-0" />
      <span>
        <strong className="text-foreground font-semibold">Demo Mode:</strong> All agricultural data & forecasts are synthetic demonstration results.
      </span>
    </div>
  )
}
