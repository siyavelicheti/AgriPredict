import React, { useEffect, useState } from 'react'
import { systemApi } from '../../services/api'
import { cn } from '../../utils'

export default function StatusIndicator({ className }) {
  const [status, setStatus] = useState({ ready: false, checking: true })

  useEffect(() => {
    let mounted = true
    systemApi.getReady()
      .then((data) => {
        if (mounted) {
          setStatus({ ready: data.status === 'ready', checking: false })
        }
      })
      .catch(() => {
        if (mounted) {
          setStatus({ ready: false, checking: false })
        }
      })
    return () => {
      mounted = false
    }
  }, [])

  return (
    <div
      className={cn(
        'inline-flex items-center gap-2 px-2.5 py-1 rounded-full text-xs font-medium border select-none transition-colors',
        status.checking
          ? 'bg-neutral-50 text-neutral-500 border-neutral-200 dark:bg-neutral-900 dark:border-neutral-800'
          : status.ready
          ? 'bg-neutral-50 text-neutral-700 border-neutral-200 dark:bg-neutral-900 dark:text-neutral-300 dark:border-neutral-800'
          : 'bg-neutral-50 text-neutral-500 border-neutral-200 dark:bg-neutral-900 dark:border-neutral-800',
        className
      )}
      title={status.ready ? 'Backend API & ML Models Connected' : 'Checking Backend Connectivity'}
    >
      <span
        className={cn(
          'w-2 h-2 rounded-full',
          status.checking
            ? 'bg-neutral-400 animate-pulse'
            : status.ready
            ? 'bg-emerald-600 dark:bg-emerald-400'
            : 'bg-amber-500'
        )}
      />
      <span className="text-[11px] font-medium tracking-tight">
        {status.checking ? 'Connecting' : status.ready ? 'ML Models Ready' : 'Backend Standby'}
      </span>
    </div>
  )
}
