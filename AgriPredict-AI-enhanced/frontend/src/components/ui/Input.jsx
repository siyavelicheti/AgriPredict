import React from 'react'
import { cn } from '../../utils'

export function Input({ className, type = 'text', ...props }) {
  return (
    <input
      type={type}
      className={cn(
        'flex h-9 w-full rounded-md border border-input bg-white px-3 py-1 text-sm shadow-subtle transition-colors file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring focus-visible:border-neutral-900 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-neutral-950 dark:focus-visible:border-neutral-100',
        className
      )}
      {...props}
    />
  )
}

export default Input
