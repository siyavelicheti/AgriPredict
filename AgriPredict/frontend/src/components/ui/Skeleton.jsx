import React from 'react'
import { cn } from '../../utils'

export function Skeleton({ className, ...props }) {
  return (
    <div
      className={cn('animate-pulse rounded-md bg-neutral-200/70 dark:bg-neutral-800/60', className)}
      {...props}
    />
  )
}

export default Skeleton
