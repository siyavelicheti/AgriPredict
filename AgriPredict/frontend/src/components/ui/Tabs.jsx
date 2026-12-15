import React from 'react'
import { cn } from '../../utils'

export function TabsList({ className, children, ...props }) {
  return (
    <div
      className={cn(
        'inline-flex h-9 items-center justify-center rounded-lg bg-neutral-100 p-1 text-muted-foreground dark:bg-neutral-900 border border-border/60',
        className
      )}
      {...props}
    >
      {children}
    </div>
  )
}

export function TabsTrigger({
  active = false,
  onClick,
  className,
  children,
  ...props
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        'inline-flex items-center justify-center whitespace-nowrap rounded-md px-3 py-1 text-xs font-medium ring-offset-background transition-all focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50',
        active
          ? 'bg-white text-foreground shadow-subtle dark:bg-neutral-950 dark:text-neutral-100'
          : 'text-neutral-500 hover:text-foreground',
        className
      )}
      {...props}
    >
      {children}
    </button>
  )
}


