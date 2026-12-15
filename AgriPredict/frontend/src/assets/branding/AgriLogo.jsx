import React from 'react'

/**
 * AgriPredict AI Brand Wordmark
 * Clean, modern, typographic brand identity.
 */
export default function AgriLogo({ className = '', markOnly = false }) {
  if (markOnly) {
    return (
      <span className="w-8 h-8 rounded-md bg-neutral-100 dark:bg-neutral-800 text-foreground font-black text-xs flex items-center justify-center select-none border border-border/80 shrink-0">
        AP
      </span>
    )
  }

  return (
    <span className="text-[16px] font-bold tracking-tight text-foreground select-none inline-flex items-center whitespace-nowrap">
      AgriPredict<span className="text-neutral-500 font-normal ml-1">AI</span>
    </span>
  )
}
