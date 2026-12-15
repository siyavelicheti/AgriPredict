import React from 'react'
import { cva } from 'class-variance-authority'
import { Loader2 } from 'lucide-react'
import { cn } from '../../utils'

const buttonVariants = cva(
  'inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium transition-all duration-150 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 active:scale-[0.98]',
  {
    variants: {
      variant: {
        primary:
          'bg-black text-white hover:bg-neutral-800 shadow-subtle dark:bg-white dark:text-black dark:hover:bg-neutral-200',
        secondary:
          'bg-white text-neutral-900 border border-border hover:bg-neutral-50 hover:border-neutral-300 shadow-subtle dark:bg-neutral-900 dark:text-neutral-100 dark:border-neutral-800 dark:hover:bg-neutral-800',
        outline:
          'border border-border bg-transparent hover:bg-neutral-100 text-foreground dark:hover:bg-neutral-900',
        ghost:
          'hover:bg-neutral-100 hover:text-foreground text-neutral-600 dark:hover:bg-neutral-900 dark:text-neutral-400',
        destructive:
          'bg-destructive text-white hover:bg-red-700 shadow-subtle',
      },
      size: {
        sm: 'h-8 px-3 text-xs gap-1.5',
        md: 'h-9 px-4 py-2 gap-2',
        lg: 'h-11 px-6 text-base gap-2.5 rounded-lg',
        icon: 'h-9 w-9 p-0',
      },
    },
    defaultVariants: {
      variant: 'primary',
      size: 'md',
    },
  }
)

export function Button({
  className,
  variant,
  size,
  loading = false,
  disabled,
  children,
  ...props
}) {
  return (
    <button
      className={cn(buttonVariants({ variant, size, className }))}
      disabled={disabled || loading}
      {...props}
    >
      {loading && <Loader2 className="w-3.5 h-3.5 animate-spin mr-1.5" />}
      {children}
    </button>
  )
}

export default Button
